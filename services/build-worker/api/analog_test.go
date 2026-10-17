package api

import (
	worker "circuitstudio/buildworker"
	"circuitstudio/buildworker/analog"
	"context"
	"encoding/json"
	"strings"
	"testing"
)

func TestAnalogEndpointAuthenticationValidationAndResults(t *testing.T) {
	s := New(t.TempDir(), func(context.Context, []byte) worker.Result { return worker.Result{} })
	defer s.Close()
	req := analog.Request{Analysis: analog.Analysis{Mode: "op", TemperatureC: 27, Seed: 17}, Elements: []analog.Element{{ID: "source", Type: "voltage-source", Nodes: []int{1, 0}, Parameters: map[string]float64{"voltageV": 5}}, {ID: "load", Type: "resistor", Nodes: []int{1, 0}, Parameters: map[string]float64{"resistanceOhms": 1000}}}}
	data, _ := json.Marshal(req)
	if w := request(s, "POST", "/api/analog", "", string(data)); w.Code != 401 {
		t.Fatal(w.Code, w.Body.String())
	}
	token := session(t, s)
	for _, body := range []string{`{}`, `{"netlist":".control\nshell touch bad"}`, string(data) + ` {}`, strings.Repeat("x", 262145)} {
		w := request(s, "POST", "/api/analog", token, body)
		if w.Code != 400 && w.Code != 413 {
			t.Fatal(w.Code, w.Body.String())
		}
	}
	w := request(s, "POST", "/api/analog", token, string(data))
	if w.Code != 200 {
		t.Fatal(w.Code, w.Body.String())
	}
	var result analog.Result
	if err := json.Unmarshal(w.Body.Bytes(), &result); err != nil || len(result.Values) != 1 || result.Engine != "ngspice" {
		t.Fatal(err, w.Body.String())
	}
	if !strings.Contains(result.Netlist, "vsense0") || result.ModelRevision != analog.Revision {
		t.Fatal("missing analysis provenance")
	}
}
