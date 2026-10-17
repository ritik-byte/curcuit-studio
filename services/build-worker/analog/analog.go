// Package analog runs typed, bounded circuit analyses using ngspice.
// User text is never accepted as a SPICE command, expression, path or model card.
package analog

import (
	"bufio"
	"bytes"
	"context"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"hash/fnv"
	"math"
	"math/rand"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

//go:embed models.json
var modelData []byte

type Parameter struct {
	Default float64 `json:"default"`
	Min     float64 `json:"min"`
	Max     float64 `json:"max"`
	Integer bool    `json:"integer"`
}
type Model struct {
	Pins       []string             `json:"pins"`
	Parameters map[string]Parameter `json:"parameters"`
}

var Models = func() map[string]Model {
	var m map[string]Model
	if err := json.Unmarshal(modelData, &m); err != nil {
		panic(err)
	}
	return m
}()

type Element struct {
	ID         string             `json:"id"`
	Type       string             `json:"type"`
	Nodes      []int              `json:"nodes"`
	Parameters map[string]float64 `json:"parameters"`
}
type Analysis struct {
	Mode              string  `json:"mode"`
	Duration          float64 `json:"duration"`
	Step              float64 `json:"step"`
	StartHz           float64 `json:"startHz"`
	StopHz            float64 `json:"stopHz"`
	Points            int     `json:"points"`
	TemperatureC      float64 `json:"temperatureC"`
	Seed              int     `json:"seed"`
	InitialConditions bool    `json:"initialConditions"`
	OutputNode        int     `json:"outputNode"`
	InputSource       string  `json:"inputSource"`
}
type Request struct {
	Elements []Element `json:"elements"`
	Analysis Analysis  `json:"analysis"`
}
type Variable struct {
	Name string `json:"name"`
	Unit string `json:"unit"`
}
type Result struct {
	Engine        string            `json:"engine"`
	EngineVersion string            `json:"engineVersion"`
	ModelRevision string            `json:"modelRevision"`
	Mode          string            `json:"mode"`
	Variables     []Variable        `json:"variables"`
	Values        [][]float64       `json:"values"`
	Imaginary     [][]float64       `json:"imaginary,omitempty"`
	Diagnostics   string            `json:"diagnostics"`
	Netlist       string            `json:"netlist"`
	Currents      map[string]string `json:"currents"`
}

const Revision = "ngspice-analog-v1"

func finite(v float64) bool   { return !math.IsNaN(v) && !math.IsInf(v, 0) }
func number(v float64) string { return strconv.FormatFloat(v, 'g', 15, 64) }

// Deck validates all parameters before substituting numbers into fixed templates.
func Deck(req Request) (string, map[string]string, error) {
	fail := func(msg string) (string, map[string]string, error) { return "", nil, errors.New(msg) }
	if len(req.Elements) == 0 || len(req.Elements) > 128 {
		return fail("ANALOG_ELEMENT_LIMIT")
	}
	a := req.Analysis
	if !finite(a.TemperatureC) || a.TemperatureC < -55 || a.TemperatureC > 150 || a.Seed < 1 || a.Seed > 2147483646 {
		return fail("ANALOG_SETTINGS")
	}
	switch a.Mode {
	case "op":
	case "tran":
		if !finite(a.Duration) || !finite(a.Step) || a.Duration <= 0 || a.Duration > 60 || a.Step < 1e-9 || a.Step > a.Duration || a.Duration/a.Step > 20000 {
			return fail("ANALOG_TIMESTEP_LIMIT")
		}
	case "ac", "noise":
		if !finite(a.StartHz) || !finite(a.StopHz) || a.StartHz < .001 || a.StopHz <= a.StartHz || a.StopHz > 1e12 || a.Points < 2 || a.Points > 2000 || math.Log10(a.StopHz/a.StartHz)*float64(a.Points) > 20000 {
			return fail("ANALOG_FREQUENCY_LIMIT")
		}
	default:
		return fail("ANALOG_MODE")
	}
	var lines []string
	lines = append(lines, "ByteLab typed analog circuit", ".options reltol=1e-5 abstol=1e-12 vntol=1e-7 itl1=300 itl4=100 method=gear", ".temp "+number(a.TemperatureC))
	ids := map[string]bool{}
	nodes := map[int]bool{}
	currents := map[string]string{}
	sources := map[string]string{}
	noiseSamples := 0
	for i, e := range req.Elements {
		if len(e.ID) == 0 || len(e.ID) > 80 || ids[e.ID] {
			return fail("ANALOG_ELEMENT_ID")
		}
		ids[e.ID] = true
		model, ok := Models[e.Type]
		if !ok || e.Type == "analog-ground" || len(e.Nodes) != len(model.Pins) {
			return fail("ANALOG_MODEL_UNAVAILABLE:" + e.Type)
		}
		for _, n := range e.Nodes {
			if n < 0 || n > 512 {
				return fail("ANALOG_NODE_LIMIT")
			}
			nodes[n] = true
		}
		for key, value := range e.Parameters {
			spec, ok := model.Parameters[key]
			if !ok || !finite(value) || value < spec.Min || value > spec.Max || spec.Integer && math.Trunc(value) != value {
				return fail("ANALOG_PARAMETER:" + e.ID + ":" + key)
			}
		}
		p := func(key string) float64 {
			if v, ok := e.Parameters[key]; ok {
				return v
			}
			return model.Parameters[key].Default
		}
		f := func(key string) string { return number(p(key)) }
		id := strconv.Itoa(i)
		n := func(j int) string { return strconv.Itoa(e.Nodes[j]) }
		// A zero-volt ammeter at terminal 0 gives a consistent current into the part.
		lead := "x" + id
		sense := "vsense" + id
		lines = append(lines, fmt.Sprintf("%s %s %s 0", sense, n(0), lead))
		currents[e.ID] = "i(" + sense + ")"
		add := func(s string) { lines = append(lines, s) }
		noiseWave := func() (string, error) {
			if a.Mode != "tran" || p("noiseRmsV") == 0 {
				return "0", nil
			}
			countFloat := math.Ceil(a.Duration/p("noiseIntervalS")) + 1
			if countFloat > 20000 {
				return "", errors.New("ANALOG_NOISE_SAMPLE_LIMIT")
			}
			count := int(countFloat)
			noiseSamples += count
			if noiseSamples > 50000 {
				return "", errors.New("ANALOG_NOISE_SAMPLE_LIMIT")
			}
			hasher := fnv.New64a()
			hasher.Write([]byte(e.ID))
			rng := rand.New(rand.NewSource(int64((hasher.Sum64() ^ uint64(a.Seed)) & 0x7fffffffffffffff)))
			var samples []string
			for j := 0; j < count; j++ {
				samples = append(samples, number(float64(j)*p("noiseIntervalS")), number(p("noiseRmsV")*rng.NormFloat64()))
			}
			return "pwl(" + strings.Join(samples, " ") + ")", nil
		}
		switch e.Type {
		case "resistor":
			add("r" + id + " " + lead + " " + n(1) + " " + f("resistanceOhms"))
		case "capacitor":
			add("c" + id + " " + lead + " " + n(1) + " " + f("capacitanceF") + " ic=" + f("initialVoltageV"))
		case "inductor":
			add("r" + id + " " + lead + " l" + id + " " + f("seriesResistanceOhms"))
			add("l" + id + " l" + id + " " + n(1) + " " + f("inductanceH") + " ic=" + f("initialCurrentA"))
		case "diode", "led":
			is, nf, rs, cj, tt, bv := p("saturationCurrentA"), p("emissionCoefficient"), p("seriesResistanceOhms"), p("junctionCapacitanceF"), p("transitTimeS"), p("breakdownVoltageV")
			if e.Type == "led" {
				nf = 2
				rs = 15
				cj = 1e-11
				tt = 1e-8
				bv = 5
				is = .02 / math.Expm1(p("forwardVoltageV")/(2*8.617333262e-5*300.15))
			}
			add("d" + id + " " + lead + " " + n(1) + " model" + id)
			add(fmt.Sprintf(".model model%s D(IS=%s N=%s RS=%s CJO=%s TT=%s BV=%s IBV=1e-6 TNOM=27)", id, number(is), number(nf), number(rs), number(cj), number(tt), number(bv)))
		case "npn", "pnp":
			add("q" + id + " " + lead + " " + n(1) + " " + n(2) + " model" + id)
			add(".model model" + id + " " + e.Type + "(IS=" + f("saturationCurrentA") + " BF=" + f("beta") + " BR=1 VAF=" + f("earlyVoltageV") + " CJE=" + f("junctionCapacitanceF") + " CJC=" + f("junctionCapacitanceF") + " TF=" + f("transitTimeS") + " TNOM=27)")
		case "nmos", "pmos":
			vt := p("thresholdV")
			if e.Type == "pmos" {
				vt = -vt
			}
			add("m" + id + " " + lead + " " + n(1) + " " + n(2) + " " + n(2) + " model" + id + " L=1u W=1u")
			add(".model model" + id + " " + e.Type + "(LEVEL=1 VTO=" + number(vt) + " KP=" + f("transconductanceAperV2") + " LAMBDA=" + f("channelModulation") + " TNOM=27)")
			if p("gateCapacitanceF") > 0 {
				add("c" + id + " " + n(1) + " " + n(2) + " " + f("gateCapacitanceF"))
			}
		case "voltage-source":
			source := "vdrive" + id
			sources[e.ID] = source
			waveform := "dc " + f("voltageV")
			switch int(p("waveform")) {
			case 0:
			case 1:
				waveform = "sin(" + f("voltageV") + " " + f("amplitudeV") + " " + f("frequencyHz") + ")"
			case 2:
				if p("pulseWidthS")+2*p("pulseRiseS") >= p("pulsePeriodS") {
					return fail("ANALOG_PULSE_PERIOD:" + e.ID)
				}
				waveform = "pulse(" + f("voltageV") + " " + f("pulseHighV") + " " + f("pulseDelayS") + " " + f("pulseRiseS") + " " + f("pulseRiseS") + " " + f("pulseWidthS") + " " + f("pulsePeriodS") + ")"
			default:
				return fail("ANALOG_WAVEFORM")
			}
			add(source + " " + lead + " " + n(1) + " " + waveform + " ac " + f("acAmplitudeV") + " " + f("acPhaseDeg"))
		case "noise-source":
			// Generate seeded samples before ngspice starts. This avoids engine-version
			// dependent initialization of TRNOISE's random generator.
			add("vnom" + id + " " + lead + " noise" + id + " " + f("voltageV"))
			wave, err := noiseWave()
			if err != nil {
				return fail(err.Error())
			}
			add("vnoise" + id + " noise" + id + " nr" + id + " " + wave)
			add("r" + id + " nr" + id + " " + n(1) + " " + f("outputResistanceOhms"))
		case "lm35", "tmp36", "ntc":
			raw := "sensorraw" + id
			noisy := "sensornoise" + id
			if e.Type == "ntc" {
				rntc := 10000 * math.Exp(3380*(1/(p("temperatureC")+273.15)-1/298.15))
				add("rfix" + id + " " + lead + " " + raw + " 10000")
				add("rntc" + id + " " + raw + " " + n(2) + " " + number(rntc))
			} else {
				offset := 0.
				minSupply := 4.
				if e.Type == "tmp36" {
					offset = .5
					minSupply = 2.7
				}
				nominal := offset + .01*p("temperatureC")
				// Powered output with finite resistance. Supply current/thermal dynamics
				// require a manufacturer macromodel and are not inferred here.
				add("bsensor" + id + " " + raw + " " + n(2) + " v=(v(" + lead + "," + n(2) + ")>=" + number(minSupply) + ") ? min(" + number(nominal) + ",v(" + lead + "," + n(2) + ")-0.1) : 0")
				add("rsupply" + id + " " + lead + " " + n(2) + " 1e12")
			}
			wave, err := noiseWave()
			if err != nil {
				return fail(err.Error())
			}
			add("vnoise" + id + " " + raw + " " + noisy + " " + wave)
			add("voffset" + id + " " + noisy + " sensorout" + id + " " + number(-p("offsetV")))
			add("rout" + id + " sensorout" + id + " " + n(1) + " " + f("outputResistanceOhms"))
		case "opamp":
			// Dominant-pole finite-gain macromodel, output limited by actual supply rails.
			ref := "oref" + id
			pole := "pole" + id
			out := "obuf" + id
			add("bref" + id + " " + ref + " 0 v=(v(" + n(2) + ")+v(" + n(3) + "))/2")
			add("gdiff" + id + " 0 " + pole + " " + lead + " " + n(1) + " 1")
			add("rpole" + id + " " + pole + " 0 " + f("openLoopGain"))
			add("cpole" + id + " " + pole + " 0 " + number(1/(2*math.Pi*p("gainBandwidthHz"))))
			add("bclip" + id + " " + out + " 0 v=max(v(" + n(3) + ")+" + f("headroomV") + ",min(v(" + n(2) + ")-" + f("headroomV") + ",v(" + ref + ")+v(" + pole + ")))")
			add("rout" + id + " " + out + " " + n(4) + " " + f("outputResistanceOhms"))
			add("rin" + id + " " + lead + " " + n(1) + " " + f("inputResistanceOhms"))
		case "battery-cell":
			if p("emptyVoltageV") >= p("fullVoltageV") {
				return fail("ANALOG_BATTERY_OCV:" + e.ID)
			}
			// Coulomb-counted SOC and one polarization RC branch; linear OCV map.
			soc := "soc" + id
			ocv := "ocv" + id
			pol := "pol" + id
			if a.Mode == "tran" {
				if !a.InitialConditions {
					return fail("ANALOG_BATTERY_INITIAL_CONDITIONS")
				}
				add("csoc" + id + " " + soc + " 0 " + number(p("capacityAh")*3600) + " ic=" + f("stateOfCharge"))
				add("bsoc" + id + " 0 " + soc + " i=i(" + sense + ")")
				add("rsoc" + id + " " + soc + " 0 1e15")
				add(".ic v(" + soc + ")=" + f("stateOfCharge"))
			} else {
				add("vsoc" + id + " " + soc + " 0 " + f("stateOfCharge"))
			}
			add("bocv" + id + " " + ocv + " " + n(1) + " v=" + f("emptyVoltageV") + "+" + number(p("fullVoltageV")-p("emptyVoltageV")) + "*max(0,min(1,v(" + soc + ")))")
			add("rpol" + id + " " + ocv + " " + pol + " " + f("polarizationResistanceOhms"))
			add("cpol" + id + " " + ocv + " " + pol + " " + f("polarizationCapacitanceF") + " ic=0")
			add("rbat" + id + " " + pol + " " + lead + " " + f("internalResistanceOhms"))
		case "dc-motor":
			winding := "mw" + id
			emf := "me" + id
			omega := "omega" + id
			add("rm" + id + " " + lead + " " + winding + " " + f("windingResistanceOhms"))
			add("lm" + id + " " + winding + " " + emf + " " + f("windingInductanceH") + " ic=0")
			add("bemf" + id + " " + emf + " " + n(1) + " v=" + f("motorConstant") + "*v(" + omega + ")")
			add("cj" + id + " " + omega + " 0 " + f("inertiaKgM2") + " ic=0")
			add("rb" + id + " " + omega + " 0 " + number(1/p("dampingNmS")))
			// Smooth Coulomb load avoids discontinuous sign() at zero speed.
			add("btorque" + id + " 0 " + omega + " i=" + f("motorConstant") + "*i(" + sense + ")-" + number(p("loadTorqueMNm")/1000) + "*tanh(v(" + omega + ")/0.01)")
			add(".ic v(" + omega + ")=0")
		default:
			return fail("ANALOG_MODEL_UNAVAILABLE:" + e.Type)
		}
	}
	if !nodes[0] {
		return fail("ANALOG_GROUND_REQUIRED")
	}
	reachable := map[int]bool{0: true}
	for pass := 0; pass < len(req.Elements); pass++ {
		changed := false
		for _, e := range req.Elements {
			connected := false
			for _, n := range e.Nodes {
				connected = connected || reachable[n]
			}
			if connected {
				for _, n := range e.Nodes {
					if !reachable[n] {
						reachable[n] = true
						changed = true
					}
				}
			}
		}
		if !changed {
			break
		}
	}
	for n := range nodes {
		if !reachable[n] {
			return fail("ANALOG_FLOATING_NETWORK")
		}
	}
	// Save only external voltages, branch ammeters and meaningful dynamic states.
	var save []string
	for n := 1; n <= 512; n++ {
		if nodes[n] {
			save = append(save, fmt.Sprintf("v(%d)", n))
		}
	}
	for i, e := range req.Elements {
		save = append(save, fmt.Sprintf("i(vsense%d)", i))
		if e.Type == "battery-cell" {
			save = append(save, fmt.Sprintf("v(soc%d)", i))
		}
		if e.Type == "dc-motor" {
			save = append(save, fmt.Sprintf("v(omega%d)", i))
		}
	}
	saved := strings.Join(save, " ")
	if a.Mode == "noise" {
		saved = "all"
	}
	lines = append(lines, ".control", "version", "set noaskquit", "set filetype=ascii", "set numdgt=15", fmt.Sprintf("setseed %d", a.Seed), "reset", fmt.Sprintf("setseed %d", a.Seed), "save "+saved)
	switch a.Mode {
	case "op":
		lines = append(lines, "op")
	case "tran":
		uic := ""
		if a.InitialConditions {
			uic = " uic"
		}
		lines = append(lines, "tran "+number(a.Step)+" "+number(a.Duration)+" 0 "+number(a.Step)+uic)
	case "ac":
		lines = append(lines, fmt.Sprintf("ac dec %d %s %s", a.Points, number(a.StartHz), number(a.StopHz)))
	case "noise":
		source, ok := sources[a.InputSource]
		if !ok || a.OutputNode == 0 || !nodes[a.OutputNode] {
			return fail("ANALOG_NOISE_PROBES")
		}
		lines = append(lines, fmt.Sprintf("noise v(%d) %s dec %d %s %s", a.OutputNode, source, a.Points, number(a.StartHz), number(a.StopHz)), "setplot noise1")
	}
	lines = append(lines, "write result.raw all", "quit", ".endc", ".end")
	return strings.Join(lines, "\n") + "\n", currents, nil
}

type cappedLog struct{ bytes.Buffer }

func (b *cappedLog) Write(p []byte) (int, error) {
	n := len(p)
	remaining := 65536 - b.Len()
	if remaining > 0 {
		if len(p) > remaining {
			p = p[:remaining]
		}
		b.Buffer.Write(p)
	}
	return n, nil
}

func Run(ctx context.Context, req Request) (Result, error) {
	deck, currents, err := Deck(req)
	if err != nil {
		return Result{}, err
	}
	binary, err := exec.LookPath("ngspice")
	if err != nil {
		return Result{}, errors.New("NGSPICE_UNAVAILABLE")
	}
	dir, err := os.MkdirTemp("", "bytelab-analog-")
	if err != nil {
		return Result{}, errors.New("ANALOG_SCRATCH")
	}
	defer os.RemoveAll(dir)
	if err = os.WriteFile(filepath.Join(dir, "circuit.cir"), []byte(deck), 0600); err != nil {
		return Result{}, errors.New("ANALOG_SCRATCH")
	}
	ctx, cancel := context.WithTimeout(ctx, 6*time.Second)
	defer cancel()
	// Hard process limits complement the deadline and bounded request/result sizes.
	limiter, err := exec.LookPath("prlimit")
	if err != nil {
		return Result{}, errors.New("ANALOG_LIMITER_UNAVAILABLE")
	}
	sandbox, err := exec.LookPath("bwrap")
	if err != nil {
		return Result{}, errors.New("ANALOG_SANDBOX_UNAVAILABLE")
	}
	cmd := exec.CommandContext(ctx, sandbox, "--unshare-all", "--unshare-user", "--disable-userns", "--new-session", "--die-with-parent", "--clearenv",
		"--setenv", "HOME", "/work", "--setenv", "TMPDIR", "/tmp", "--setenv", "LC_ALL", "C",
		"--ro-bind", "/usr", "/usr", "--symlink", "usr/bin", "/bin", "--symlink", "usr/lib", "/lib", "--symlink", "usr/lib64", "/lib64",
		"--proc", "/proc", "--remount-ro", "/proc", "--dev", "/dev", "--tmpfs", "/tmp", "--bind", dir, "/work", "--chdir", "/work", "--remount-ro", "/", "--cap-drop", "ALL",
		limiter, "--as=536870912", "--cpu=6", "--fsize=8388608", "--", binary, "-n", "-b", "circuit.cir")
	cmd.Dir = dir
	cmd.Env = []string{"HOME=" + dir, "TMPDIR=" + dir, "LANG=C", "LC_ALL=C", "SPICE_NO_GNUREADLINE=1"}
	var log cappedLog
	cmd.Stdout = &log
	cmd.Stderr = &log
	runErr := cmd.Run()
	if ctx.Err() != nil {
		return Result{}, errors.New("ANALOG_TIMEOUT")
	}
	data, readErr := os.ReadFile(filepath.Join(dir, "result.raw"))
	if runErr != nil || readErr != nil || strings.Contains(strings.ToLower(log.String()), "timestep too small") || strings.Contains(strings.ToLower(log.String()), "simulation(s) aborted") {
		return Result{Diagnostics: log.String()}, errors.New("ANALOG_SOLVE_FAILED")
	}
	if len(data) > 8*1024*1024 {
		return Result{}, errors.New("ANALOG_RESULT_LIMIT")
	}
	result, err := ParseRaw(data)
	if err != nil {
		return Result{}, err
	}
	if req.Analysis.Mode == "tran" {
		end := result.Values[len(result.Values)-1][0]
		if end < req.Analysis.Duration*(1-1e-7) {
			return Result{Diagnostics: log.String()}, errors.New("ANALOG_INCOMPLETE_RESULT")
		}
		for j, variable := range result.Variables {
			if strings.HasPrefix(variable.Name, "v(soc") {
				for _, row := range result.Values {
					if row[j] < -1e-6 || row[j] > 1.000001 {
						return Result{Diagnostics: log.String()}, errors.New("ANALOG_BATTERY_SOC_RANGE: shorten the run or adjust initial charge; valid SOC is between 0 and 1")
					}
				}
			}
		}
	}
	result.Engine = "ngspice"
	for _, word := range strings.Fields(log.String()) {
		if strings.HasPrefix(word, "ngspice-") {
			result.EngineVersion = word
			break
		}
	}
	result.ModelRevision = Revision
	result.Mode = req.Analysis.Mode
	result.Diagnostics = log.String()
	result.Netlist = deck
	result.Currents = currents
	return result, nil
}

// ParseRaw accepts only one complete finite ASCII plot; partial results fail closed.
func ParseRaw(data []byte) (Result, error) {
	fail := func() (Result, error) { return Result{}, errors.New("ANALOG_INVALID_RESULT") }
	scanner := bufio.NewScanner(bytes.NewReader(data))
	scanner.Buffer(make([]byte, 4096), 1024*1024)
	nvars, npoints := 0, 0
	complex := false
	section := ""
	r := Result{}
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if strings.HasPrefix(line, "Flags:") {
			complex = strings.Contains(line, "complex")
		}
		if strings.HasPrefix(line, "No. Variables:") {
			nvars, _ = strconv.Atoi(strings.TrimSpace(strings.TrimPrefix(line, "No. Variables:")))
		}
		if strings.HasPrefix(line, "No. Points:") {
			npoints, _ = strconv.Atoi(strings.TrimSpace(strings.TrimPrefix(line, "No. Points:")))
		}
		if line == "Variables:" {
			section = "variables"
			continue
		}
		if line == "Values:" {
			section = "values"
			break
		}
		if section == "variables" {
			fields := strings.Fields(line)
			if len(fields) < 3 || len(fields) > 5 {
				return fail()
			}
			index, err := strconv.Atoi(fields[0])
			if err != nil || index != len(r.Variables) {
				return fail()
			}
			r.Variables = append(r.Variables, Variable{Name: fields[1], Unit: fields[2]})
		}
	}
	if section != "values" || nvars < 1 || nvars > 1024 || npoints < 1 || npoints > 50000 || nvars*npoints > 500000 || len(r.Variables) != nvars {
		return fail()
	}
	for i := 0; i < npoints; i++ {
		row := make([]float64, nvars)
		imag := make([]float64, nvars)
		for j := 0; j < nvars; j++ {
			if !scanner.Scan() {
				return fail()
			}
			for j == 0 && strings.TrimSpace(scanner.Text()) == "" {
				if !scanner.Scan() {
					return fail()
				}
			}
			fields := strings.Fields(scanner.Text())
			value := ""
			if j == 0 {
				if len(fields) != 2 {
					return fail()
				}
				idx, err := strconv.Atoi(fields[0])
				if err != nil || idx != i {
					return fail()
				}
				value = fields[1]
			} else {
				if len(fields) != 1 {
					return fail()
				}
				value = fields[0]
			}
			values := strings.Split(value, ",")
			if len(values) != 1 && len(values) != 2 {
				return fail()
			}
			if complex && len(values) != 2 {
				return fail()
			}
			v, err := strconv.ParseFloat(values[0], 64)
			if err != nil || !finite(v) {
				return fail()
			}
			row[j] = v
			if len(values) == 2 {
				v, err = strconv.ParseFloat(values[1], 64)
				if err != nil || !finite(v) {
					return fail()
				}
				imag[j] = v
			}
		}
		r.Values = append(r.Values, row)
		if complex {
			r.Imaginary = append(r.Imaginary, imag)
		}
	}
	for scanner.Scan() {
		if strings.TrimSpace(scanner.Text()) != "" {
			return fail()
		}
	}
	if scanner.Err() != nil {
		return fail()
	}
	return r, nil
}
