package buildworker

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"os"
	"path/filepath"
	"sort"
	"testing"
	"time"
)

func TestOfflineReproducibleFirmware(t *testing.T) {
	fixtures := map[string]string{
		"blink":  "void setup(){pinMode(13,OUTPUT);}\nvoid loop(){digitalWrite(13,HIGH);delay(100);digitalWrite(13,LOW);delay(100);}\n",
		"button": "void setup(){pinMode(13,OUTPUT);pinMode(2,INPUT_PULLUP);}\nvoid loop(){digitalWrite(13,digitalRead(2)==LOW?HIGH:LOW);}\n",
	}
	records := map[string]any{}
	for name, source := range fixtures {
		t.Run(name, func(t *testing.T) {
			w := New(workspace(t))
			var first []byte
			durations := []float64{}
			for i := 0; i < 10; i++ {
				started := time.Now()
				got := w.Build(context.Background(), []byte(source))
				durations = append(durations, time.Since(started).Seconds())
				if got.State != "succeeded" {
					t.Fatalf("%s: %s", got.State, got.Diagnostics)
				}
				program := got.Artifacts["firmware.bin"]
				if len(program) == 0 || len(program)%2 != 0 || len(program) > 32256 {
					t.Fatalf("invalid program size: %d", len(program))
				}
				if i == 0 {
					first = program
				} else if !bytes.Equal(first, program) {
					t.Fatal("non-reproducible program bytes")
				}
				if i == 0 {
					dir := filepath.Join("testdata", "compiled", name)
					if err := os.MkdirAll(dir, 0755); err != nil {
						t.Fatal(err)
					}
					for file, data := range got.Artifacts {
						if err := os.WriteFile(filepath.Join(dir, file), data, 0644); err != nil {
							t.Fatal(err)
						}
					}
					os.WriteFile(filepath.Join(dir, "sketch.ino"), []byte(source), 0644)
				}
			}
			digest := sha256.Sum256(first)
			ordered := append([]float64(nil), durations...)
			sort.Float64s(ordered)
			if ordered[9] > 30 {
				t.Fatalf("build p95 exceeded 30 seconds: %f", ordered[9])
			}
			records[name] = map[string]any{"sha256": hex.EncodeToString(digest[:]), "bytes": len(first), "build_seconds": durations, "p95_seconds": ordered[9]}
		})
	}
	if !t.Failed() {
		data, _ := json.MarshalIndent(records, "", "  ")
		if err := os.WriteFile("testdata/compiled/build-evidence.json", data, 0644); err != nil {
			t.Fatal(err)
		}
	}
}

func TestInvalidFirmwareFails(t *testing.T) {
	got := New(workspace(t)).Build(context.Background(), []byte("this is invalid C++"))
	if got.State != "failed" || len(got.Artifacts) != 0 || len(got.Diagnostics) == 0 {
		t.Fatalf("%s %s", got.State, got.Diagnostics)
	}
}
