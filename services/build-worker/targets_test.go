package buildworker

import (
	"context"
	"os"
	"path/filepath"
	"testing"
)

func TestSensorFirmware(t *testing.T) {
	source := []byte("void setup(){Serial.begin(115200);pinMode(13,OUTPUT);}\nvoid loop(){int value=analogRead(A0);Serial.println(value);digitalWrite(13,value>512);delay(20);}\n")
	for _, board := range []string{"uno", "nano"} {
		target := "arduino:avr:" + board
		if board == "nano" {
			target += ":cpu=atmega328"
		}
		result := New(workspace(t)).BuildTarget(context.Background(), source, target)
		if result.State != "succeeded" {
			t.Fatal(result.State, result.Diagnostics)
		}
		dir := filepath.Join("testdata", "compiled", "analog-"+board)
		if err := os.MkdirAll(dir, 0755); err != nil {
			t.Fatal(err)
		}
		for file, data := range result.Artifacts {
			if err := os.WriteFile(filepath.Join(dir, file), data, 0644); err != nil {
				t.Fatal(err)
			}
		}
		if err := os.WriteFile(filepath.Join(dir, "sketch.ino"), source, 0644); err != nil {
			t.Fatal(err)
		}
	}
}
func TestTargetSpecificCompilation(t *testing.T) {
	w := New(workspace(t))
	source := []byte("#ifndef ARDUINO_AVR_NANO\n#error wrong board target\n#endif\nvoid setup(){pinMode(13,OUTPUT);}\nvoid loop(){digitalWrite(13,HIGH);}\n")
	result := w.BuildTarget(context.Background(), source, "arduino:avr:nano:cpu=atmega328")
	if result.State != "succeeded" {
		t.Fatal(result.State, result.Diagnostics)
	}
	if len(result.Artifacts["firmware.bin"]) == 0 {
		t.Fatal("missing Nano artifact")
	}
	if result = w.BuildTarget(context.Background(), source, "arduino:avr:uno"); result.State != "failed" {
		t.Fatal("Nano-only source passed Uno target", result.State)
	}
	for _, target := range []string{"esp32:esp32:esp32", "arduino:avr:leonardo", "arduino:avr:uno;id", "--build-property=bad"} {
		if result = w.BuildTarget(context.Background(), source, target); result.State != "unsupported_target" {
			t.Fatal(target, result.State)
		}
	}
}

func TestMegaAndDisplayLibrary(t *testing.T) {
	source := []byte("#include <LiquidCrystal.h>\n#ifndef ARDUINO_AVR_MEGA2560\n#error wrong target\n#endif\nLiquidCrystal lcd(12,11,5,4,3,2);\nvoid setup(){lcd.begin(16,2);lcd.print(\"Mega\");pinMode(53,OUTPUT);}\nvoid loop(){digitalWrite(53,HIGH);delay(20);digitalWrite(53,LOW);delay(20);}\n")
	result := New(workspace(t)).BuildTarget(context.Background(), source, "arduino:avr:mega")
	if result.State != "succeeded" {
		t.Fatal(result.State, result.Diagnostics)
	}
	if TargetLimit("arduino:avr:mega") != 253952 || len(result.Artifacts["firmware.bin"]) == 0 {
		t.Fatal("invalid Mega profile")
	}
}
