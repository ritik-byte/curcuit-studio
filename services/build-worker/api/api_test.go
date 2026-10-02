package api

import (
	worker "circuitstudio/buildworker"
	"context"
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestBuildTargetIsAuthenticatedAndPreserved(t *testing.T) {
	called := make(chan string, 1)
	s := NewTargets(t.TempDir(), func(_ context.Context, _ []byte, target string) worker.Result {
		called <- target
		return worker.Result{State: "succeeded", Artifacts: map[string][]byte{"firmware.bin": {0, 0}}}
	})
	defer s.Close()
	token := session(t, s)
	if got := request(s, "POST", "/api/builds", token, `{"source":"hello","target":"esp32:esp32:esp32"}`).Code; got != 400 {
		t.Fatal(got)
	}
	w := request(s, "POST", "/api/builds", token, `{"source":"hello","target":"arduino:avr:nano:cpu=atmega328"}`)
	if w.Code != 202 {
		t.Fatal(w.Code, w.Body)
	}
	var j Job
	json.Unmarshal(w.Body.Bytes(), &j)
	if j.Target != "arduino:avr:nano:cpu=atmega328" {
		t.Fatal(j)
	}
	select {
	case target := <-called:
		if target != j.Target {
			t.Fatal(target)
		}
	case <-time.After(time.Second):
		t.Fatal("build not called")
	}
}

func request(s *Server, method, path, token, body string) *httptest.ResponseRecorder {
	r := httptest.NewRequest(method, "http://127.0.0.1:8787"+path, strings.NewReader(body))
	r.Header.Set("Origin", "http://127.0.0.1:8787")
	r.Header.Set("X-Circuit-Client", "1")
	r.Header.Set("X-Circuit-Session", token)
	r.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	s.ServeHTTP(w, r)
	return w
}
func session(t *testing.T, s *Server) string {
	t.Helper()
	w := request(s, "POST", "/api/session", "", "")
	if w.Code != 200 {
		t.Fatal(w.Code, w.Body)
	}
	var value struct{ Token string }
	json.Unmarshal(w.Body.Bytes(), &value)
	return value.Token
}
func TestOriginAndAuthorization(t *testing.T) {
	s := New(t.TempDir(), func(context.Context, []byte) worker.Result { return worker.Result{State: "succeeded"} })
	defer s.Close()
	for _, host := range []string{"evil.test", "localhost:8787"} {
		r := httptest.NewRequest("POST", "http://"+host+"/api/session", nil)
		r.Header.Set("X-Circuit-Client", "1")
		w := httptest.NewRecorder()
		s.ServeHTTP(w, r)
		if w.Code != 403 {
			t.Fatal(w.Code)
		}
	}
	r := httptest.NewRequest("POST", "http://127.0.0.1:8787/api/session", nil)
	r.Header.Set("Origin", "https://evil.test")
	r.Header.Set("X-Circuit-Client", "1")
	w := httptest.NewRecorder()
	s.ServeHTTP(w, r)
	if w.Code != 403 {
		t.Fatal(w.Code)
	}
	if got := request(s, "POST", "/api/builds", "", `{"source":"hello"}`).Code; got != 401 {
		t.Fatal(got)
	}
	token := session(t, s)
	if got := request(s, "POST", "/api/builds", token, `{"source":"hello","command":"bad"}`).Code; got != 400 {
		t.Fatal(got)
	}
	if got := request(s, "POST", "/api/builds", token, `{"source":"`+strings.Repeat("a", 1048576)+`"}`).Code; got != 413 {
		t.Fatal(got)
	}
}
func TestQueueOwnershipCancellationAndRetention(t *testing.T) {
	entered := make(chan struct{}, 8)
	s := New(t.TempDir(), func(ctx context.Context, source []byte) worker.Result {
		entered <- struct{}{}
		<-ctx.Done()
		return worker.Result{State: "cancelled"}
	})
	defer s.Close()
	token := session(t, s)
	other := session(t, s)
	var ids []string
	for i := 0; i < 3; i++ {
		w := request(s, "POST", "/api/builds", token, `{"source":"hello"}`)
		if w.Code != 202 {
			t.Fatal(w.Code, w.Body)
		}
		var j Job
		json.Unmarshal(w.Body.Bytes(), &j)
		ids = append(ids, j.ID)
	}
	select {
	case <-entered:
	case <-time.After(time.Second):
		t.Fatal("worker not started")
	}
	if got := request(s, "POST", "/api/builds", token, `{"source":"hello"}`).Code; got != 429 {
		t.Fatal(got)
	}
	if got := request(s, "GET", "/api/builds/"+ids[0], other, "").Code; got != 404 {
		t.Fatal(got)
	}
	if got := request(s, "DELETE", "/api/builds/"+ids[1], token, "").Code; got != 200 {
		t.Fatal(got)
	}
	if got := request(s, "DELETE", "/api/builds/"+ids[0], token, "").Code; got != 200 {
		t.Fatal(got)
	}
	deadline := time.Now().Add(time.Second)
	for {
		w := request(s, "GET", "/api/builds/"+ids[0], token, "")
		var j Job
		json.Unmarshal(w.Body.Bytes(), &j)
		if j.State == "cancelled" {
			break
		}
		if time.Now().After(deadline) {
			t.Fatal(w.Body)
		}
		time.Sleep(time.Millisecond)
	}
	s.mu.Lock()
	if s.jobs[ids[0]].source != nil {
		t.Error("source retained")
	}
	s.jobs[ids[0]].expires = time.Now().Add(-time.Second)
	s.mu.Unlock()
	if got := request(s, "GET", "/api/builds/"+ids[0], token, "").Code; got != 404 {
		t.Fatal(got)
	}
}

func TestLeaseAndSuccessfulArtifact(t *testing.T) {
	s := New(t.TempDir(), func(ctx context.Context, source []byte) worker.Result {
		<-ctx.Done()
		return worker.Result{State: "succeeded", Artifacts: map[string][]byte{"firmware.bin": {0, 0}}}
	})
	defer s.Close()
	token := session(t, s)
	w := request(s, "POST", "/api/builds", token, `{"source":"hello"}`)
	var j Job
	json.Unmarshal(w.Body.Bytes(), &j)
	s.mu.Lock()
	s.jobs[j.ID].lease = time.Now().Add(-time.Second)
	s.prune()
	s.mu.Unlock()
	deadline := time.Now().Add(time.Second)
	for {
		w = request(s, "GET", "/api/builds/"+j.ID, token, "")
		json.Unmarshal(w.Body.Bytes(), &j)
		if j.State == "cancelled" {
			break
		}
		if time.Now().After(deadline) {
			t.Fatal(w.Body)
		}
		time.Sleep(time.Millisecond)
	}
	if len(j.Firmware) != 0 {
		t.Fatal("cancelled artifact exposed")
	}
}
func TestArtifactChecksAndSessionRevocation(t *testing.T) {
	for _, program := range [][]byte{{}, {0}, {0, 0}, make([]byte, 32258)} {
		t.Run("size"+string(rune(len(program)+65)), func(t *testing.T) {
			s := New(t.TempDir(), func(context.Context, []byte) worker.Result {
				return worker.Result{State: "succeeded", Artifacts: map[string][]byte{"firmware.bin": program}}
			})
			defer s.Close()
			token := session(t, s)
			w := request(s, "POST", "/api/builds", token, `{"source":"hello"}`)
			var j Job
			json.Unmarshal(w.Body.Bytes(), &j)
			deadline := time.Now().Add(time.Second)
			for {
				w = request(s, "GET", "/api/builds/"+j.ID, token, "")
				json.Unmarshal(w.Body.Bytes(), &j)
				if j.State != "running" && j.State != "queued" {
					break
				}
				if time.Now().After(deadline) {
					t.Fatal(w.Body)
				}
				time.Sleep(time.Millisecond)
			}
			if len(program) == 2 {
				if j.State != "succeeded" || j.SourceHash != hash([]byte("hello")) || j.FirmwareHash != hash(program) {
					t.Fatal(j)
				}
			} else if j.State != "invalid_artifact" || len(j.Firmware) != 0 {
				t.Fatal(j)
			}
			request(s, "DELETE", "/api/session", token, "")
			if request(s, "GET", "/api/builds/"+j.ID, token, "").Code != 401 {
				t.Fatal("revoked session accepted")
			}
		})
	}
}
