package api

import (
	"fmt"
	"net"
	"net/url"
	"strconv"
	"strings"
)

// publicOrigin validates operator configuration, not request-provided proxy headers.
// Only loopback development origins may use HTTP. Paths, credentials, wildcard
// hosts and multiple origins are never accepted.
func publicOrigin(value string) (string, string, error) {
	if value == "" {
		value = origin
	}
	fail := func() (string, string, error) {
		return "", "", fmt.Errorf("BYTELAB_PUBLIC_ORIGIN must be one HTTP(S) origin without credentials, query or path; HTTPS is required outside loopback")
	}
	if strings.ContainsAny(value, "?#\\ \t\r\n") {
		return fail()
	}
	u, err := url.Parse(value)
	if err != nil || u.User != nil || u.Opaque != "" || u.Host == "" || (u.Path != "" && u.Path != "/") || u.RawPath != "" || (u.Scheme != "http" && u.Scheme != "https") {
		return fail()
	}
	hostname := strings.ToLower(u.Hostname())
	ip := net.ParseIP(hostname)
	if ip == nil {
		if len(hostname) > 253 {
			return fail()
		}
		for _, label := range strings.Split(hostname, ".") {
			if len(label) == 0 || len(label) > 63 || label[0] == '-' || label[len(label)-1] == '-' {
				return fail()
			}
			for _, c := range label {
				if !(c >= 'a' && c <= 'z' || c >= '0' && c <= '9' || c == '-') {
					return fail()
				}
			}
		}
	}
	if u.Scheme == "http" && hostname != "localhost" && (ip == nil || !ip.IsLoopback()) {
		return fail()
	}
	port := u.Port()
	if port != "" {
		n, err := strconv.Atoi(port)
		if err != nil || n < 1 || n > 65535 || strconv.Itoa(n) != port {
			return fail()
		}
	} else if strings.HasSuffix(u.Host, ":") {
		return fail()
	}
	if u.Scheme == "https" && port == "443" || u.Scheme == "http" && port == "80" {
		port = ""
	}
	host := hostname
	if strings.Contains(hostname, ":") {
		host = "[" + hostname + "]"
	}
	if port != "" {
		host = net.JoinHostPort(hostname, port)
	}
	return u.Scheme + "://" + host, host, nil
}
