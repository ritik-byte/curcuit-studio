package buildworker

import (
	"context"
	"os"
	"path/filepath"
	"testing"
)

func TestRoboticsFirmware(t *testing.T) {
	for _, name := range []string{"servo", "stepper", "relay"} {
		source, err := os.ReadFile(filepath.Join("testdata", "robotics", name+".ino"))
		if err != nil {
			t.Fatal(err)
		}
		result := New(workspace(t)).BuildTarget(context.Background(), source, "arduino:avr:uno")
		if result.State != "succeeded" {
			t.Fatal(name, result.State, result.Diagnostics)
		}
		dir := filepath.Join("testdata", "compiled", name)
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
