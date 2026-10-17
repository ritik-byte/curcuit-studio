package analog

import (
	"context"
	"math"
	"os/exec"
	"strings"
	"testing"
)

func settings(mode string) Analysis {
	return Analysis{Mode: mode, Duration: .01, Step: 1e-5, StartHz: 10, StopHz: 100000, Points: 20, TemperatureC: 27, Seed: 17, InitialConditions: true}
}
func element(id, typ string, nodes []int, p map[string]float64) Element {
	return Element{ID: id, Type: typ, Nodes: nodes, Parameters: p}
}
func solve(t *testing.T, r Request) Result {
	t.Helper()
	if _, err := exec.LookPath("ngspice"); err != nil {
		t.Fatal("ngspice is required for analog model validation")
	}
	result, err := Run(context.Background(), r)
	if err != nil {
		t.Fatalf("%v\n%s\n%s", err, result.Diagnostics, result.Netlist)
	}
	return result
}
func column(t *testing.T, r Result, name string) int {
	t.Helper()
	for i, v := range r.Variables {
		if v.Name == name {
			return i
		}
	}
	t.Fatalf("missing %s in %+v", name, r.Variables)
	return 0
}
func near(t *testing.T, got, want, tol float64) {
	t.Helper()
	if math.Abs(got-want) > tol {
		t.Fatalf("got %.12g, want %.12g ± %.3g", got, want, tol)
	}
}
func source(id string, plus, minus int, v float64) Element {
	return element(id, "voltage-source", []int{plus, minus}, map[string]float64{"voltageV": v})
}
func resistor(id string, plus, minus int, r float64) Element {
	return element(id, "resistor", []int{plus, minus}, map[string]float64{"resistanceOhms": r})
}

func TestDividerPowerAndSourceCurrent(t *testing.T) {
	r := solve(t, Request{Analysis: settings("op"), Elements: []Element{source("supply", 1, 0, 9), resistor("r1", 1, 2, 1000), resistor("r2", 2, 0, 2000), resistor("load", 2, 0, 2000)}})
	v := r.Values[0]
	near(t, v[column(t, r, "v(2)")], 4.5, 1e-7)
	i1 := v[column(t, r, r.Currents["r1"])]
	i2 := v[column(t, r, r.Currents["r2"])]
	il := v[column(t, r, r.Currents["load"])]
	is := v[column(t, r, r.Currents["supply"])]
	near(t, i1, i2+il, 1e-12)
	near(t, -9*is, i1*i1*1000+i2*i2*2000+il*il*2000, 1e-10)
}

func TestRCTransientAndAC(t *testing.T) {
	e := []Element{source("supply", 1, 0, 1), resistor("r", 1, 2, 1000), element("c", "capacitor", []int{2, 0}, map[string]float64{"capacitanceF": 1e-6})}
	r := solve(t, Request{Analysis: settings("tran"), Elements: e})
	timeCol := column(t, r, "time")
	vcol := column(t, r, "v(2)")
	for _, row := range r.Values {
		near(t, row[vcol], 1-math.Exp(-row[timeCol]/.001), .002)
	}
	a := settings("ac")
	a.StartHz = 1 / (2 * math.Pi * .001)
	a.StopHz = a.StartHz * 10
	a.Points = 10
	ac := solve(t, Request{Analysis: a, Elements: e})
	k := column(t, ac, "v(2)")
	near(t, ac.Values[0][k], .5, 1e-5)
	near(t, ac.Imaginary[0][k], -.5, 1e-5)
}

func TestRLTransient(t *testing.T) {
	a := settings("tran")
	a.Duration = .01
	a.Step = 1e-5
	r := solve(t, Request{Analysis: a, Elements: []Element{source("s", 1, 0, 1), resistor("r", 1, 2, 10), element("l", "inductor", []int{2, 0}, map[string]float64{"inductanceH": .01, "seriesResistanceOhms": 1})}})
	k := column(t, r, r.Currents["l"])
	tc := column(t, r, "time")
	for _, row := range r.Values {
		near(t, row[k], (1-math.Exp(-row[tc]*11/.01))/11, .0002)
	}
}

func TestDiodeTemperatureAndReverseLeakage(t *testing.T) {
	e := []Element{source("s", 1, 0, 1), resistor("r", 1, 2, 1000), element("d", "diode", []int{2, 0}, nil)}
	cold := solve(t, Request{Analysis: settings("op"), Elements: e})
	a := settings("op")
	a.TemperatureC = 80
	hot := solve(t, Request{Analysis: a, Elements: e})
	if hot.Values[0][column(t, hot, "v(2)")] >= cold.Values[0][column(t, cold, "v(2)")] {
		t.Fatal("forward voltage should fall at fixed load as temperature rises")
	}
	e[0] = source("s", 1, 0, -1)
	rev := solve(t, Request{Analysis: settings("op"), Elements: e})
	if math.Abs(rev.Values[0][column(t, rev, rev.Currents["d"])]) > 1e-8 {
		t.Fatal("reverse diode conducts unexpectedly")
	}
}

func TestTransistorsAndOpamp(t *testing.T) {
	for _, typ := range []string{"npn", "pnp"} {
		sign := 1.
		if typ == "pnp" {
			sign = -1
		}
		r := solve(t, Request{Analysis: settings("op"), Elements: []Element{source("vcc", 1, 0, sign*5), source("base", 2, 0, sign*.65), resistor("rc", 1, 3, 1000), element("q", typ, []int{3, 2, 0}, nil)}})
		ic := r.Values[0][column(t, r, r.Currents["q"])]
		if sign*ic <= 0 || sign*ic > .005 {
			t.Fatal("invalid collector current", ic)
		}
	}
	for _, typ := range []string{"nmos", "pmos"} {
		sign := 1.
		if typ == "pmos" {
			sign = -1
		}
		r := solve(t, Request{Analysis: settings("op"), Elements: []Element{source("vcc", 1, 0, sign*5), source("gate", 2, 0, sign*3), resistor("rd", 1, 3, 1000), element("m", typ, []int{3, 2, 0}, nil)}})
		i := r.Values[0][column(t, r, r.Currents["m"])]
		if sign*i < .001 || sign*i > .005 {
			t.Fatal("invalid drain current", i)
		}
	}
	r := solve(t, Request{Analysis: settings("op"), Elements: []Element{source("vcc", 1, 0, 5), source("in", 2, 0, 1), element("u", "opamp", []int{2, 3, 1, 0, 3}, nil), resistor("load", 3, 0, 10000)}})
	near(t, r.Values[0][column(t, r, "v(3)")], 1, 1e-4)
}

func TestMotorInductanceAndFlyback(t *testing.T) {
	a := settings("tran")
	a.Duration = .05
	a.Step = .00002
	e := []Element{source("supply", 1, 0, 9), element("gate", "voltage-source", []int{3, 0}, map[string]float64{"waveform": 2, "voltageV": 0, "pulseHighV": 5, "pulseDelayS": .001, "pulseRiseS": 1e-6, "pulseWidthS": .01, "pulsePeriodS": .1}), element("motor", "dc-motor", []int{1, 2}, nil), element("driver", "nmos", []int{2, 3, 0}, map[string]float64{"transconductanceAperV2": 1}), element("flyback", "diode", []int{2, 1}, nil), element("suppression", "capacitor", []int{1, 2}, map[string]float64{"capacitanceF": 1e-6})}
	r := solve(t, Request{Analysis: a, Elements: e})
	omega := column(t, r, "v(omega2)")
	current := column(t, r, r.Currents["motor"])
	tc := column(t, r, "time")
	positive := false
	flyback := false
	diodeCurrent := column(t, r, r.Currents["flyback"])
	v1, v2 := column(t, r, "v(1)"), column(t, r, "v(2)")
	for _, row := range r.Values {
		if row[tc] > .005 && row[omega] > 0 && row[current] > 0 {
			positive = true
		}
		if !finite(row[omega]) {
			t.Fatal("nonfinite motor state")
		}
		if row[tc] > .01105 && row[tc] < .012 && row[diodeCurrent] > .001 {
			flyback = true
			if row[v1]-row[v2] < -1.2 {
				t.Fatal("flyback diode failed to clamp motor voltage")
			}
		}
	}
	if !positive {
		t.Fatal("motor did not accelerate")
	}
	if !flyback {
		t.Fatal("no current flowed through the flyback diode after turn-off")
	}
}

func TestBatteryDischargeAndNoise(t *testing.T) {
	a := settings("tran")
	a.Duration = .5
	a.Step = .001
	r := solve(t, Request{Analysis: a, Elements: []Element{element("cell", "battery-cell", []int{1, 0}, map[string]float64{"capacityAh": .001, "polarizationCapacitanceF": 1}), resistor("load", 1, 0, 10)}})
	k := column(t, r, "v(soc0)")
	if r.Values[len(r.Values)-1][k] >= .99 {
		t.Fatal("SOC did not decrease")
	}
	charge := 0.
	ci := column(t, r, r.Currents["cell"])
	tc := column(t, r, "time")
	for j := 1; j < len(r.Values); j++ {
		charge += (r.Values[j][ci] + r.Values[j-1][ci]) * .5 * (r.Values[j][tc] - r.Values[j-1][tc])
	}
	near(t, r.Values[len(r.Values)-1][k], 1+charge/3.6, 3e-6)
	if r.Values[len(r.Values)-1][column(t, r, "v(1)")] >= r.Values[0][column(t, r, "v(1)")] {
		t.Fatal("battery voltage did not sag")
	}
	a = settings("tran")
	a.Duration = .01
	a.Step = .00001
	req := Request{Analysis: a, Elements: []Element{element("sensor", "noise-source", []int{1, 0}, nil), resistor("load", 1, 0, 1e6)}}
	first, second := solve(t, req), solve(t, req)
	if len(first.Values) != len(second.Values) {
		t.Fatal("noise replay length differs")
	}
	for i := range first.Values {
		for j := range first.Values[i] {
			near(t, first.Values[i][j], second.Values[i][j], 1e-12)
		}
	}
	a = settings("noise")
	a.OutputNode = 2
	a.InputSource = "s"
	noise := solve(t, Request{Analysis: a, Elements: []Element{source("s", 1, 0, 0), resistor("r", 1, 2, 1000), element("c", "capacitor", []int{2, 0}, nil)}})
	if len(noise.Values) < 2 {
		t.Fatal("missing noise spectrum")
	}
	no := column(t, noise, "onoise_spectrum")
	freq := noise.Values[0][column(t, noise, "frequency")]
	near(t, noise.Values[0][no], math.Sqrt(4*1.380649e-23*300.15*1000)/math.Sqrt(1+math.Pow(2*math.Pi*freq*.001, 2)), 1e-13)
}

func TestRejectUnsafeAndInvalidInput(t *testing.T) {
	good := Request{Analysis: settings("op"), Elements: []Element{source("s", 1, 0, 5), resistor("r", 1, 0, 1000)}}
	for _, bad := range []Request{
		{Analysis: settings("op"), Elements: []Element{element("x", ".include", []int{1, 0}, nil)}},
		{Analysis: settings("op"), Elements: []Element{element("x", "resistor", []int{1, 0}, map[string]float64{"resistanceOhms": -1})}},
		{Analysis: settings("op"), Elements: []Element{element("x", "resistor", []int{1, 0}, map[string]float64{"command": 1})}},
	} {
		if _, _, err := Deck(bad); err == nil {
			t.Fatal("invalid input accepted")
		}
	}
	good.Elements[1].ID = "x\n.control\nshell touch hacked"
	deck, _, err := Deck(good)
	if err != nil {
		t.Fatal(err)
	}
	if strings.Contains(deck, "hacked") {
		t.Fatal("ID injected into netlist")
	}
	for _, raw := range []string{"", "No. Variables: 1\nNo. Points: 1\nVariables:\n0 v(1) voltage\nValues:\n0 NaN\n", "No. Variables: 1\nNo. Points: 2\nVariables:\n0 v(1) voltage\nValues:\n0 1\n"} {
		if _, err := ParseRaw([]byte(raw)); err == nil {
			t.Fatal("invalid raw accepted")
		}
	}
}

func TestSensorCalibrationLoadingAndSupply(t *testing.T) {
	for _, tc := range []struct {
		typ  string
		want float64
	}{{"lm35", .25}, {"tmp36", .75}, {"ntc", 2.5}} {
		r := solve(t, Request{Analysis: settings("op"), Elements: []Element{source("s", 1, 0, 5), element("sensor", tc.typ, []int{1, 2, 0}, nil), resistor("load", 2, 0, 1e12)}})
		near(t, r.Values[0][column(t, r, "v(2)")], tc.want, 1e-6)
	}
	r := solve(t, Request{Analysis: settings("op"), Elements: []Element{source("s", 1, 0, 5), element("sensor", "tmp36", []int{1, 2, 0}, map[string]float64{"offsetV": .01, "outputResistanceOhms": 100}), resistor("load", 2, 0, 100)}})
	near(t, r.Values[0][column(t, r, "v(2)")], .38, 1e-6)
	r = solve(t, Request{Analysis: settings("op"), Elements: []Element{source("s", 1, 0, 3.3), element("sensor", "lm35", []int{1, 2, 0}, nil), resistor("load", 2, 0, 10000)}})
	near(t, r.Values[0][column(t, r, "v(2)")], 0, 1e-9)
}

func TestMOSAnalyticalCurrentAndOpampBandwidth(t *testing.T) {
	r := solve(t, Request{Analysis: settings("op"), Elements: []Element{source("drain", 1, 0, 5), source("gate", 2, 0, 3), element("m", "nmos", []int{1, 2, 0}, nil)}})
	near(t, r.Values[0][column(t, r, r.Currents["m"])], .5*.1*math.Pow(3-2, 2)*(1+.01*5), 1e-7)
	a := settings("ac")
	a.StartHz = 1e6
	a.StopHz = 1e7
	a.Points = 10
	r = solve(t, Request{Analysis: a, Elements: []Element{element("rail", "voltage-source", []int{1, 0}, map[string]float64{"voltageV": 5, "acAmplitudeV": 0}), source("in", 2, 0, 2.5), element("u", "opamp", []int{2, 3, 1, 0, 3}, nil), resistor("load", 3, 0, 10000)}})
	k := column(t, r, "v(3)")
	near(t, math.Hypot(r.Values[0][k], r.Imaginary[0][k]), 1/math.Sqrt(2), .003)
	r = solve(t, Request{Analysis: settings("op"), Elements: []Element{source("rail", 1, 0, 5), source("in", 2, 0, 10), element("u", "opamp", []int{2, 3, 1, 0, 3}, nil), resistor("load", 3, 0, 10000)}})
	if r.Values[0][column(t, r, "v(3)")] >= 5 {
		t.Fatal("opamp output exceeded its supply")
	}
}

func TestFloatingNetworksAndFractionalWaveformsFail(t *testing.T) {
	for _, elements := range [][]Element{
		{source("s", 1, 0, 5), resistor("isolated", 2, 3, 1000)},
		{element("s", "voltage-source", []int{1, 0}, map[string]float64{"waveform": 1.5})},
	} {
		if _, _, err := Deck(Request{Analysis: settings("op"), Elements: elements}); err == nil {
			t.Fatal("invalid circuit accepted")
		}
	}
}
