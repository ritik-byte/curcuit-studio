// Package api is the session-scoped control plane, served behind a trusted gateway.
package api

import (
	worker "circuitstudio/buildworker"
	"circuitstudio/buildworker/analog"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"
	"unicode/utf8"
)

const origin = "http://127.0.0.1:8787"

type Job struct {
	Target       string `json:"target"`
	ID           string `json:"id"`
	State        string `json:"state"`
	Diagnostics  string `json:"diagnostics"`
	SourceHash   string `json:"sourceHash"`
	FirmwareHash string `json:"firmwareHash,omitempty"`
	Firmware     []byte `json:"firmware,omitempty"`
	Profile      string `json:"profile"`
	owner        string
	source       []byte
	expires      time.Time
	lease        time.Time
	ctx          context.Context
	cancel       context.CancelFunc
}
type Server struct {
	publicOrigin    string
	publicHost      string
	mu              sync.Mutex
	static          string
	build           func(context.Context, []byte, string) worker.Result
	sessions        map[string]time.Time
	jobs            map[string]*Job
	queue           chan *Job
	ctx             context.Context
	cancel          context.CancelFunc
	done            chan struct{}
	maintenanceDone chan struct{}
	analogSlots     chan struct{}
}

func randomID() string {
	var b [32]byte
	if _, err := rand.Read(b[:]); err != nil {
		panic(err)
	}
	return hex.EncodeToString(b[:])
}
func hash(b []byte) string { h := sha256.Sum256(b); return hex.EncodeToString(h[:]) }
func New(static string, build func(context.Context, []byte) worker.Result) *Server {
	return NewTargets(static, func(ctx context.Context, source []byte, _ string) worker.Result { return build(ctx, source) })
}
func NewTargets(static string, build func(context.Context, []byte, string) worker.Result) *Server {
	s, err := NewTargetsForOrigin(static, build, "")
	if err != nil {
		panic(err) // the built-in loopback default must always be valid
	}
	return s
}

// NewTargetsForOrigin rejects invalid configuration before starting workers.
// This changes request validation only; the listener stays bound to loopback.
func NewTargetsForOrigin(static string, build func(context.Context, []byte, string) worker.Result, configuredOrigin string) (*Server, error) {
	allowedOrigin, allowedHost, err := publicOrigin(configuredOrigin)
	if err != nil {
		return nil, err
	}
	ctx, cancel := context.WithCancel(context.Background())
	s := &Server{publicOrigin: allowedOrigin, publicHost: allowedHost, static: static, build: build, sessions: map[string]time.Time{}, jobs: map[string]*Job{}, queue: make(chan *Job, 3), ctx: ctx, cancel: cancel, done: make(chan struct{}), maintenanceDone: make(chan struct{}), analogSlots: make(chan struct{}, 2)}
	go s.work()
	go func() {
		defer close(s.maintenanceDone)
		ticker := time.NewTicker(time.Second)
		defer ticker.Stop()
		for {
			select {
			case <-ctx.Done():
				return
			case <-ticker.C:
				s.mu.Lock()
				s.prune()
				s.mu.Unlock()
			}
		}
	}()
	return s, nil
}
func (s *Server) Close() {
	s.cancel()
	<-s.done
	<-s.maintenanceDone
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, j := range s.jobs {
		j.cancel()
		j.source = nil
		j.Firmware = nil
	}
	clear(s.jobs)
	clear(s.sessions)
}
func (s *Server) work() {
	defer close(s.done)
	for {
		select {
		case <-s.ctx.Done():
			return
		case j := <-s.queue:
			s.mu.Lock()
			if j.State != "queued" {
				s.mu.Unlock()
				continue
			}
			j.State = "running"
			source := j.source
			s.mu.Unlock()
			result := s.build(j.ctx, source, j.Target)
			s.mu.Lock()
			if j.ctx.Err() != nil {
				result = worker.Result{State: "cancelled"}
			}
			j.source = nil
			j.cancel()
			j.expires = time.Now().Add(time.Hour)
			j.State = result.State
			j.Diagnostics = result.Diagnostics
			if len(j.Diagnostics) > 256*1024 {
				j.Diagnostics = j.Diagnostics[:256*1024]
			}
			if result.State == "succeeded" {
				firmware := result.Artifacts["firmware.bin"]
				if len(firmware) == 0 || len(firmware) > worker.TargetLimit(j.Target) || len(firmware)%2 != 0 {
					j.State = "invalid_artifact"
				} else {
					j.Firmware = firmware
					j.FirmwareHash = hash(firmware)
				}
			}
			s.mu.Unlock()
		}
	}
}
func reply(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}
func reject(w http.ResponseWriter, status int, code string) {
	reply(w, status, map[string]string{"error": code})
}
func (s *Server) prune() {
	now := time.Now()
	for key, until := range s.sessions {
		if now.After(until) {
			delete(s.sessions, key)
		}
	}
	for key, j := range s.jobs {
		if (j.State == "queued" || j.State == "running") && now.After(j.lease) {
			j.cancel()
			if j.State == "queued" {
				j.State = "cancelled"
				j.source = nil
			}
		}
		if j.State != "queued" && j.State != "running" && now.After(j.expires) {
			delete(s.jobs, key)
		}
	}
}
func (s *Server) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Referrer-Policy", "no-referrer")
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Content-Security-Policy", "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
	if r.Host != s.publicHost {
		reject(w, 403, "HOST_REJECTED")
		return
	}
	if r.URL.Path == "/healthz" {
		if r.Method != http.MethodGet {
			w.Header().Set("Allow", "GET")
			reject(w, http.StatusMethodNotAllowed, "METHOD_NOT_ALLOWED")
			return
		}
		reply(w, http.StatusOK, map[string]string{"status": "ok", "service": "bytelab"})
		return
	}
	if !strings.HasPrefix(r.URL.Path, "/api/") {
		s.asset(w, r)
		return
	}
	if r.Header.Get("X-Circuit-Client") != "1" || (r.Header.Get("Origin") != s.publicOrigin && !(r.Header.Get("Origin") == "" && r.Header.Get("Sec-Fetch-Site") == "same-origin")) {
		reject(w, 403, "ORIGIN_REJECTED")
		return
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	s.prune()
	if r.URL.Path == "/api/session" && r.Method == "POST" {
		if len(s.sessions) >= 32 {
			reject(w, 429, "SESSION_LIMIT")
			return
		}
		token := randomID()
		s.sessions[token] = time.Now().Add(24 * time.Hour)
		reply(w, 200, map[string]string{"token": token})
		return
	}
	token := r.Header.Get("X-Circuit-Session")
	if _, ok := s.sessions[token]; !ok {
		reject(w, 401, "SESSION_REQUIRED")
		return
	}
	if r.URL.Path == "/api/analog" && r.Method == "POST" {
		// Long analyses must not hold the control-plane/session mutex.
		s.mu.Unlock()
		s.serveAnalog(w, r)
		s.mu.Lock()
		return
	}
	if r.URL.Path == "/api/session" && r.Method == "DELETE" {
		delete(s.sessions, token)
		for id, j := range s.jobs {
			if j.owner == token {
				j.cancel()
				if j.State == "queued" {
					j.State = "cancelled"
					j.source = nil
				}
				delete(s.jobs, id)
			}
		}
		reply(w, 200, map[string]bool{"closed": true})
		return
	}
	if r.URL.Path == "/api/builds" && r.Method == "POST" {
		active := 0
		for _, j := range s.jobs {
			if j.State == "queued" || j.State == "running" {
				active++
			}
		}
		if active >= 3 || len(s.queue) == cap(s.queue) {
			reject(w, 429, "BUILD_QUEUE_FULL")
			return
		}
		if r.Header.Get("Content-Type") != "application/json" {
			reject(w, 415, "JSON_REQUIRED")
			return
		}
		data, err := io.ReadAll(io.LimitReader(r.Body, 1048577))
		if err != nil {
			reject(w, 400, "BODY_READ")
			return
		}
		if len(data) > 1048576 {
			reject(w, 413, "BODY_LIMIT")
			return
		}
		if !utf8.Valid(data) {
			reject(w, 400, "INVALID_UTF8")
			return
		}
		var body struct {
			Source string `json:"source"`
			Target string `json:"target"`
		}
		dec := json.NewDecoder(strings.NewReader(string(data)))
		dec.DisallowUnknownFields()
		if err := dec.Decode(&body); err != nil {
			reject(w, 400, "INVALID_REQUEST")
			return
		}
		var extra any
		if dec.Decode(&extra) != io.EOF || len(body.Source) == 0 || !utf8.ValidString(body.Source) || strings.ContainsRune(body.Source, 0) {
			reject(w, 400, "INVALID_SOURCE")
			return
		}
		if body.Target == "" {
			body.Target = "arduino:avr:uno"
		}
		if worker.TargetLimit(body.Target) == 0 {
			reject(w, 400, "UNSUPPORTED_TARGET")
			return
		}
		// Retention is a bounded cache, not a quota on successful development.
		// Never evict a queued or running job, including another session's job.
		if len(s.jobs) >= 32 {
			var oldest *Job
			for _, previous := range s.jobs {
				if previous.State != "queued" && previous.State != "running" && (oldest == nil || previous.expires.Before(oldest.expires)) {
					oldest = previous
				}
			}
			if oldest == nil {
				reject(w, 429, "BUILD_QUEUE_FULL")
				return
			}
			oldest.cancel()
			delete(s.jobs, oldest.ID)
		}
		ctx, cancel := context.WithCancel(s.ctx)
		j := &Job{ID: randomID(), State: "queued", SourceHash: hash([]byte(body.Source)), Profile: "arduino-cli-1.5.1_avr-1.8.8", owner: token, source: []byte(body.Source), ctx: ctx, cancel: cancel, expires: time.Now().Add(time.Hour), lease: time.Now().Add(10 * time.Second)}
		s.jobs[j.ID] = j
		j.Target = body.Target
		s.queue <- j
		reply(w, 202, j)
		return
	}
	if strings.HasPrefix(r.URL.Path, "/api/builds/") {
		j := s.jobs[strings.TrimPrefix(r.URL.Path, "/api/builds/")]
		if j == nil || j.owner != token {
			reject(w, 404, "BUILD_NOT_FOUND")
			return
		}
		if r.Method == "GET" {
			j.lease = time.Now().Add(10 * time.Second)
			reply(w, 200, j)
			return
		}
		if r.Method == "DELETE" {
			j.cancel()
			if j.State == "queued" {
				j.State = "cancelled"
				j.source = nil
			}
			reply(w, 200, j)
			return
		}
	}
	reject(w, 404, "NOT_FOUND")
}

func (s *Server) serveAnalog(w http.ResponseWriter, r *http.Request) {
	select {
	case s.analogSlots <- struct{}{}:
		defer func() { <-s.analogSlots }()
	default:
		reject(w, 429, "ANALOG_BUSY")
		return
	}
	if r.Header.Get("Content-Type") != "application/json" {
		reject(w, 415, "JSON_REQUIRED")
		return
	}
	data, err := io.ReadAll(io.LimitReader(r.Body, 262145))
	if err != nil || len(data) > 262144 {
		reject(w, 413, "ANALOG_REQUEST_LIMIT")
		return
	}
	var req analog.Request
	decoder := json.NewDecoder(strings.NewReader(string(data)))
	decoder.DisallowUnknownFields()
	if decoder.Decode(&req) != nil {
		reject(w, 400, "ANALOG_REQUEST_INVALID")
		return
	}
	var extra any
	if decoder.Decode(&extra) != io.EOF {
		reject(w, 400, "ANALOG_REQUEST_INVALID")
		return
	}
	if _, _, err = analog.Deck(req); err != nil {
		reject(w, 400, err.Error())
		return
	}
	ctx, cancel := context.WithCancel(r.Context())
	defer cancel()
	stop := context.AfterFunc(s.ctx, cancel)
	defer stop()
	result, err := analog.Run(ctx, req)
	if err != nil {
		reply(w, 422, map[string]string{"error": err.Error(), "diagnostics": result.Diagnostics})
		return
	}
	reply(w, 200, result)
}
func (s *Server) asset(w http.ResponseWriter, r *http.Request) {
	if r.Method != "GET" && r.Method != "HEAD" {
		reject(w, 405, "METHOD")
		return
	}
	name := strings.TrimPrefix(r.URL.Path, "/")
	if name == "" {
		name = "index.html"
	}
	if strings.Contains(name, "/") || strings.Contains(name, "\\") || strings.Contains(name, "..") || name[0] == '.' {
		reject(w, 404, "NOT_FOUND")
		return
	}
	switch filepath.Ext(name) {
	case ".html", ".js", ".css", ".wasm", ".ttf", ".png", ".jpg", ".webp":
	default:
		reject(w, 404, "NOT_FOUND")
		return
	}
	file, err := os.Open(filepath.Join(s.static, name))
	if err != nil {
		reject(w, 404, "NOT_FOUND")
		return
	}
	defer file.Close()
	info, err := file.Stat()
	if err != nil || !info.Mode().IsRegular() {
		reject(w, 404, "NOT_FOUND")
		return
	}
	if strings.HasSuffix(name, ".wasm") {
		w.Header().Set("Content-Type", "application/wasm")
	}
	http.ServeContent(w, r, name, info.ModTime(), file)
}
