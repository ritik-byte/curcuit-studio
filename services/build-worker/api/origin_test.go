package api

import (
	worker "circuitstudio/buildworker"
	"context"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestConfiguredOriginValidation(t *testing.T) {
	for _, tc := range []struct{ input, want string }{
		{"", origin},
		{"https://lab.example.com", "https://lab.example.com"},
		{"https://LAB.example.com:443/", "https://lab.example.com"},
		{"https://lab.example.com:8443", "https://lab.example.com:8443"},
		{"http://localhost:9000", "http://localhost:9000"},
		{"http://127.0.0.1:80/", "http://127.0.0.1"},
		{"http://[::1]:8787", "http://[::1]:8787"},
	} {
		t.Run(tc.input, func(t *testing.T) {
			got, host, err := publicOrigin(tc.input)
			if err != nil || got != tc.want || host == "" {
				t.Fatalf("origin %q, host %q, error %v", got, host, err)
			}
		})
	}
	for _, value := range []string{
		"http://lab.example.com", "http://10.0.0.1", "http://127.0.0.1.evil.test",
		"https://*.example.com", "https://good.test,evil.test", "https://user:pass@good.test",
		"https://good.test/path", "https://good.test/?q=x", "https://good.test/#",
		"https://good.test?", "https://good.test#fragment", "https://good.test:0",
		"https://good.test:65536", "https://good.test:0443", "https://good.test:",
		"https://good.test:-1", "https://-bad.test", "https://bad..test", "https://bad_.test",
		"https://good.test.", "https://", "file:///tmp", "//good.test", "https://good.test\n",
		" https://good.test", "https://good.test\\evil", "https://good.test/%2f",
		"https://" + strings.Repeat("a", 64) + ".test",
	} {
		t.Run(value, func(t *testing.T) {
			s, err := NewTargetsForOrigin(t.TempDir(), nil, value)
			if err == nil {
				s.Close()
				t.Fatal("invalid configuration accepted", value)
			}
			if s != nil {
				t.Fatal("server started for rejected configuration")
			}
		})
	}
}

func TestDomainOriginGuardAndLiveness(t *testing.T) {
	const domain = "https://lab.example.com"
	s, err := NewTargetsForOrigin(t.TempDir(), func(context.Context, []byte, string) worker.Result {
		t.Error("a health/session request must never compile")
		return worker.Result{}
	}, domain)
	if err != nil {
		t.Fatal(err)
	}
	defer s.Close()
	for _, tc := range []struct {
		name, host, requestOrigin, fetch, client, method, path string
		want                                                   int
	}{
		{"configured origin", "lab.example.com", domain, "same-origin", "1", "POST", "/api/session", 200},
		{"fetch without origin", "lab.example.com", "", "same-origin", "1", "POST", "/api/session", 200},
		{"foreign origin", "lab.example.com", "https://evil.test", "same-origin", "1", "POST", "/api/session", 403},
		{"old origin", "lab.example.com", origin, "same-origin", "1", "POST", "/api/session", 403},
		{"missing proof", "lab.example.com", "", "", "1", "POST", "/api/session", 403},
		{"null origin", "lab.example.com", "null", "same-origin", "1", "POST", "/api/session", 403},
		{"cross-site fetch", "lab.example.com", "", "cross-site", "1", "POST", "/api/session", 403},
		{"client missing", "lab.example.com", domain, "same-origin", "", "POST", "/api/session", 403},
		{"host spoof", "evil.test", domain, "same-origin", "1", "POST", "/api/session", 403},
		{"localhost host", "127.0.0.1:8787", domain, "same-origin", "1", "POST", "/api/session", 403},
		{"unowned job", "lab.example.com", domain, "same-origin", "1", "GET", "/api/builds/missing", 401},
		{"health", "lab.example.com", "", "", "", "GET", "/healthz", 200},
		{"health method", "lab.example.com", "", "", "", "POST", "/healthz", 405},
		{"health host", "evil.test", "", "", "", "GET", "/healthz", 403},
	} {
		t.Run(tc.name, func(t *testing.T) {
			r := httptest.NewRequest(tc.method, "http://"+tc.host+tc.path, nil)
			r.Header.Set("Origin", tc.requestOrigin)
			r.Header.Set("Sec-Fetch-Site", tc.fetch)
			r.Header.Set("X-Circuit-Client", tc.client)
			// A proxy-supplied header cannot override the configured host or origin.
			r.Header.Set("X-Forwarded-Host", "lab.example.com")
			r.Header.Set("X-Forwarded-Proto", "https")
			w := httptest.NewRecorder()
			s.ServeHTTP(w, r)
			if w.Code != tc.want {
				t.Fatalf("status %d, wanted %d: %s", w.Code, tc.want, w.Body)
			}
			if tc.name == "health" && (w.Body.String() != "{\"service\":\"bytelab\",\"status\":\"ok\"}\n" || w.Header().Get("Cache-Control") != "no-store") {
				t.Fatal("unexpected health response", w.Body, w.Header())
			}
			if w.Header().Get("Content-Security-Policy") == "" {
				t.Fatal("security headers missing")
			}
		})
	}
}
