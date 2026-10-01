package buildworker

import (
	"context"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func workspace(t *testing.T) string {
	t.Helper()
	base := "/var/lib/circuitstudio/test-jobs"
	if err := os.MkdirAll(base, 0755); err != nil {
		t.Fatal(err)
	}
	dir, err := os.MkdirTemp(base, "case-")
	if err != nil {
		t.Fatal(err)
	}
	if err = os.Chmod(dir, 0755); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { os.RemoveAll(dir) })
	return dir
}

func probe(t *testing.T, code string, names ...string) Result {
	t.Helper()
	w := New(workspace(t))
	got := w.run(context.Background(), []byte(code), []string{"/usr/bin/python3", "-I", "/input/sketch.ino"}, names)
	if files, _ := filepath.Glob(filepath.Join(w.root, "job-*")); len(files) != 0 {
		t.Fatalf("job files remain: %v", files)
	}
	return got
}

func TestDiagnosticsLimit(t *testing.T) {
	got := probe(t, "import os\nfor _ in range(1024): os.write(2,b'x'*1024)\n")
	if got.State != "output_limit" || len(got.Diagnostics) > 256*1024 || len(got.Artifacts) != 0 {
		t.Fatalf("state=%s bytes=%d", got.State, len(got.Diagnostics))
	}
}

func TestArtifacts(t *testing.T) {
	for _, tc := range []struct {
		name, code string
		success    bool
	}{
		{"regular", "open('/work/firmware.bin','wb').write(b'\\x00\\x00')", true},
		{"symlink", "import os;os.symlink('/etc/passwd','/work/firmware.bin')", false},
		{"hardlink", "import os;open('/work/other','wb').write(b'x');os.link('/work/other','/work/firmware.bin')", false},
		{"fifo", "import os;os.mkfifo('/work/firmware.bin')", false},
		{"oversized", "open('/work/firmware.bin','wb').write(b'x'*(2*1024*1024+1))", false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			got := probe(t, tc.code, "firmware.bin")
			want := "artifact_rejected"
			if tc.success {
				want = "succeeded"
			}
			if got.State != want {
				t.Fatalf("%s: %s", got.State, got.Diagnostics)
			}
		})
	}
	got := probe(t, "pass", "../secret")
	if got.State != "invalid_request" {
		t.Fatalf("traversal accepted: %s", got.State)
	}
}

func TestCrashCannotPublish(t *testing.T) {
	got := probe(t, "import os;open('/work/firmware.bin','wb').write(b'partial');os.abort()", "firmware.bin")
	if got.State != "failed" || len(got.Artifacts) != 0 {
		t.Fatalf("%+v", got)
	}
}

func TestSourceLimit(t *testing.T) {
	got := probe(t, strings.Repeat("x", 1024*1024+1))
	if got.State != "invalid_request" {
		t.Fatal(got.State)
	}
}

func TestCancellationAndTimeout(t *testing.T) {
	for _, cancel := range []bool{false, true} {
		t.Run(map[bool]string{false: "timeout", true: "cancel"}[cancel], func(t *testing.T) {
			w := New(workspace(t))
			w.timeout = 500 * time.Millisecond
			ctx, stop := context.WithCancel(context.Background())
			defer stop()
			if cancel {
				time.AfterFunc(250*time.Millisecond, stop)
				w.timeout = 10 * time.Second
			}
			started := time.Now()
			got := w.run(ctx, []byte("import os,signal,time\nsignal.signal(signal.SIGTERM,signal.SIG_IGN)\nos.fork()\ntime.sleep(20)"), []string{"/usr/bin/python3", "-I", "/input/sketch.ino"}, nil)
			want := "timed_out"
			if cancel {
				want = "cancelled"
			}
			if got.State != want || time.Since(started) > 5*time.Second {
				t.Fatalf("%s after %s", got.State, time.Since(started))
			}
			if files, _ := filepath.Glob(filepath.Join(w.root, "job-*")); len(files) != 0 {
				t.Fatal("job cleanup incomplete")
			}
		})
	}
}

func TestFilesystemAndNetwork(t *testing.T) {
	w := New(workspace(t))
	sentinel := filepath.Join(w.root, "other-job-secret")
	if err := os.WriteFile(sentinel, []byte("synthetic"), 0600); err != nil {
		t.Fatal(err)
	}
	code := `import os, socket, errno
from pathlib import Path
assert not Path("SENTINEL").exists()
for p in ['/mnt/c','/root','/run','/home','/proc/1/rootSENTINEL']:
 assert not Path(p).exists(), p
for p in ['/input/sketch.ino','/usr/forbidden','/dev/forbidden','/forbidden']:
 try: open(p,'wb').write(b'x')
 except OSError as e: assert e.errno in (errno.EROFS,errno.EACCES), e
 else: raise AssertionError(p)
for family in (socket.AF_INET,socket.AF_INET6,socket.AF_VSOCK):
 try: socket.socket(family,socket.SOCK_STREAM)
 except OSError as e: assert e.errno in (errno.EAFNOSUPPORT,errno.EPERM,errno.EACCES), e
 else: raise AssertionError(family)
print('ISOLATED')
`
	got := w.run(context.Background(), []byte(strings.ReplaceAll(code, "SENTINEL", sentinel)), []string{"/usr/bin/python3", "-I", "/input/sketch.ino"}, nil)
	if got.State != "succeeded" || !strings.Contains(got.Diagnostics, "ISOLATED") {
		t.Fatalf("%s %s", got.State, got.Diagnostics)
	}
	if data, err := os.ReadFile(sentinel); err != nil || string(data) != "synthetic" {
		t.Fatal("outside file changed")
	}
}

func TestAllScratchPathsShareQuota(t *testing.T) {
	got := probe(t, `import os,errno
paths=['/work','/tmp','/dev/shm']
assert len({os.stat(p).st_dev for p in paths})==1
assert os.statvfs('/work').f_blocks*os.statvfs('/work').f_frsize==128*1024*1024
try:
 for i in range(129):
  with open(paths[i%3]+'/chunk'+str(i),'wb') as f:f.write(b'x'*1024*1024)
except OSError as e:assert e.errno==errno.ENOSPC
else:raise AssertionError('quota escaped')
`)
	if got.State != "succeeded" {
		t.Fatalf("%s %s", got.State, got.Diagnostics)
	}
}

func TestMemoryAndProcessLimits(t *testing.T) {
	got := probe(t, "blocks=[bytearray(1024*1024) for _ in range(600)]")
	if got.State != "failed" {
		t.Fatalf("memory: %s", got.State)
	}
	got = probe(t, `import os,errno,signal,time
children=[]
try:
 for _ in range(128):
  try: pid=os.fork()
  except OSError as e:
   assert e.errno==errno.EAGAIN and len(children)<64
   break
  if pid==0:time.sleep(10);os._exit(0)
  children.append(pid)
 else:raise AssertionError('process limit escaped')
finally:
 for pid in children:os.kill(pid,signal.SIGKILL)
 for pid in children:os.waitpid(pid,0)
`)
	if got.State != "succeeded" {
		t.Fatalf("processes: %s %s", got.State, got.Diagnostics)
	}
}
