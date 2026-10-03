// Package buildworker runs the private Linux feasibility builder. Only Build
// accepts source; arbitrary commands are private to the integration tests.
package buildworker

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
	"syscall"
	"time"
	"unicode/utf8"
)

const diagnosticLimit = 256 * 1024
const artifactLimit = 2 * 1024 * 1024
const toolchain = "/opt/circuitstudio/toolchain"

type Result struct {
	State       string            `json:"state"`
	Diagnostics string            `json:"diagnostics"`
	Artifacts   map[string][]byte `json:"artifacts,omitempty"`
}
type Worker struct {
	root    string
	timeout time.Duration
	mu      sync.Mutex
}

func New(root string) *Worker { return &Worker{root: root, timeout: 60 * time.Second} }

type boundedOutput struct {
	mu    sync.Mutex
	data  []byte
	limit chan struct{}
	once  sync.Once
}

func (b *boundedOutput) Write(p []byte) (int, error) {
	b.mu.Lock()
	defer b.mu.Unlock()
	count := len(p)
	room := diagnosticLimit - len(b.data)
	if len(p) > room {
		p = p[:room]
		b.once.Do(func() { close(b.limit) })
	}
	b.data = append(b.data, p...)
	return count, nil // drain until supervisor stops the whole cgroup
}
func (b *boundedOutput) text() string {
	b.mu.Lock()
	defer b.mu.Unlock()
	return strings.ToValidUTF8(string(b.data), "?")
}

func control(args ...string) (string, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 4*time.Second)
	defer cancel()
	output, err := exec.CommandContext(ctx, "/usr/bin/systemctl", args...).CombinedOutput()
	return strings.TrimSpace(string(output)), err
}

func (w *Worker) run(ctx context.Context, source []byte, command []string, names []string) (result Result) {
	w.mu.Lock()
	defer w.mu.Unlock() // one active job per local worker
	result.State = "invalid_request"
	if len(source) == 0 || len(source) > 1024*1024 || !utf8.Valid(source) || bytes.IndexByte(source, 0) >= 0 || len(command) == 0 {
		return
	}
	seen := map[string]bool{}
	for _, name := range names {
		if (name != "firmware.bin" && name != "firmware.elf" && name != "firmware.hex") || seen[name] {
			return
		}
		seen[name] = true
	}
	if ctx.Err() != nil {
		result.State = "cancelled"
		return
	}
	result.State = "infrastructure_error"
	if os.Geteuid() != 0 {
		result.Diagnostics = "Dedicated Linux supervisor requires root for job setup"
		return
	}
	if err := os.MkdirAll(w.root, 0755); err != nil {
		result.Diagnostics = err.Error()
		return
	}
	lock, err := w.lockRoot()
	if err != nil {
		result.State = "busy"
		return
	}
	defer lock.Close()
	if err = w.recoverLocked(); err != nil {
		result.State = "cleanup_failed"
		result.Diagnostics = err.Error()
		return
	}
	id := make([]byte, 16)
	if _, err = rand.Read(id); err != nil {
		return
	}
	suffix := hex.EncodeToString(id)
	unit := "circuitstudio-build-" + suffix
	job := filepath.Join(w.root, "job-"+suffix)
	if err = os.Mkdir(job, 0755); err != nil {
		result.Diagnostics = err.Error()
		return
	}
	mounted := false
	defer func() {
		if !mounted {
			if err := os.RemoveAll(job); err != nil {
				result.State = "cleanup_failed"
				result.Artifacts = nil
			}
		}
	}()
	if err = os.Chmod(job, 0755); err != nil {
		return
	}
	input := filepath.Join(job, "input")
	work := filepath.Join(job, "work")
	for _, dir := range []string{input, work} {
		if err = os.Mkdir(dir, 0755); err != nil {
			return
		}
	}
	if err = os.WriteFile(filepath.Join(input, "sketch.ino"), source, 0444); err != nil {
		return
	}
	if err = syscall.Mount("tmpfs", work, "tmpfs", syscall.MS_NODEV|syscall.MS_NOSUID|syscall.MS_NOEXEC, "size=134217728,mode=1777"); err != nil {
		result.Diagnostics = err.Error()
		return
	}
	mounted = true
	defer func() {
		if err := syscall.Unmount(work, 0); err != nil {
			result.State = "cleanup_failed"
			result.Artifacts = nil
		} else {
			mounted = false
		}
	}()
	for _, dir := range []string{"tmp", "shm", "home"} {
		if err = os.Mkdir(filepath.Join(work, dir), 0777); err != nil {
			return
		}
		if err = os.Chmod(filepath.Join(work, dir), 0777); err != nil {
			return
		}
	}
	properties := []string{"DynamicUser=yes", "NoNewPrivileges=yes", "MemoryMax=512M", "MemorySwapMax=0", "TasksMax=64", "CPUQuota=200%", "RuntimeMaxSec=60s", "TimeoutStopSec=1s", "KillMode=control-group", "LimitCORE=0", "RestrictAddressFamilies=AF_UNIX AF_NETLINK"}
	properties = append(properties, "ReadWritePaths="+work)
	args := []string{"--quiet", "--wait", "--pipe", "--unit=" + unit}
	for _, p := range properties {
		args = append(args, "--property="+p)
	}
	args = append(args, "/usr/bin/bwrap", "--unshare-all", "--unshare-user", "--disable-userns", "--new-session", "--die-with-parent", "--clearenv",
		"--setenv", "PATH", "/usr/bin:/bin", "--setenv", "HOME", "/work/home", "--setenv", "TMPDIR", "/tmp", "--setenv", "LC_ALL", "C", "--setenv", "SOURCE_DATE_EPOCH", "0",
		"--ro-bind", "/usr", "/usr", "--symlink", "usr/bin", "/bin", "--symlink", "usr/lib", "/lib", "--symlink", "usr/lib64", "/lib64",
		"--proc", "/proc", "--remount-ro", "/proc", "--dir", "/dev")
	for _, name := range []string{"null", "zero", "random", "urandom"} {
		args = append(args, "--dev-bind", "/dev/"+name, "/dev/"+name)
	}
	args = append(args, "--symlink", "/proc/self/fd", "/dev/fd", "--symlink", "/work/shm", "/dev/shm", "--symlink", "/work/tmp", "/tmp",
		"--ro-bind", input, "/input", "--bind", work, "/work")
	if _, err := os.Stat(toolchain); err == nil {
		args = append(args, "--ro-bind", toolchain, "/toolchain")
	}
	args = append(args, "--chdir", "/work", "--remount-ro", "/", "--cap-drop", "ALL")
	args = append(args, command...)
	output := &boundedOutput{limit: make(chan struct{})}
	cmd := exec.Command("/usr/bin/systemd-run", args...)
	cmd.Stdout = output
	cmd.Stderr = output
	cmd.SysProcAttr = &syscall.SysProcAttr{Pdeathsig: syscall.SIGKILL}
	if err = cmd.Start(); err != nil {
		result.Diagnostics = err.Error()
		return
	}
	done := make(chan error, 1)
	go func() { done <- cmd.Wait() }()
	stopped := false
	defer func() {
		if !stopped {
			_, _ = control("stop", unit)
		}
		_, _ = control("reset-failed", unit)
	}()
	timer := time.NewTimer(w.timeout)
	defer timer.Stop()
	var runErr error
	select {
	case runErr = <-done:
		result.State = "succeeded"
	case <-output.limit:
		result.State = "output_limit"
	case <-ctx.Done():
		result.State = "cancelled"
	case <-timer.C:
		result.State = "timed_out"
	}
	if result.State != "succeeded" {
		// The launcher is stopped before the unit. Never interpret systemd-run's
		// exit 0 after an intentional stop as a successful compilation.
		_, _ = control("stop", unit)
		_ = cmd.Process.Kill()
		select {
		case <-done:
		case <-time.After(2 * time.Second):
			result.State = "cleanup_failed"
		}
	}
	unitState, _ := control("show", unit, "--property=Result", "--value")
	_, stopErr := control("stop", unit)
	if stopErr != nil {
		if load, _ := control("show", unit, "--property=LoadState", "--value"); load == "not-found" {
			stopErr = nil
		}
	}
	stopped = stopErr == nil
	group, _ := control("show", unit, "--property=ControlGroup", "--value")
	if group != "" {
		if pids, e := os.ReadFile(filepath.Join("/sys/fs/cgroup", group, "cgroup.procs")); e == nil && len(bytes.TrimSpace(pids)) > 0 {
			result.State = "cleanup_failed"
		}
	}
	if stopErr != nil {
		result.State = "cleanup_failed"
	}
	result.Diagnostics = output.text()
	select {
	case <-output.limit:
		if result.State == "succeeded" {
			result.State = "output_limit"
		}
	default:
	}
	if result.State != "succeeded" {
		return
	}
	if ctx.Err() != nil {
		result.State = "cancelled"
		return
	}
	if runErr != nil || (unitState != "" && unitState != "success") {
		result.State = "failed"
		return
	}
	result.Artifacts, err = collect(work, names)
	if err != nil {
		result.State = "artifact_rejected"
		result.Artifacts = nil
		result.Diagnostics = err.Error()
	}
	return
}

func collect(dir string, names []string) (map[string][]byte, error) {
	fd, err := syscall.Open(dir, syscall.O_RDONLY|syscall.O_DIRECTORY|syscall.O_NOFOLLOW, 0)
	if err != nil {
		return nil, err
	}
	defer syscall.Close(fd)
	result := map[string][]byte{}
	remaining := int64(artifactLimit)
	for _, name := range names {
		fileFD, e := syscall.Openat(fd, name, syscall.O_RDONLY|syscall.O_NOFOLLOW|syscall.O_NONBLOCK, 0)
		if e != nil {
			return nil, errors.New("artifact missing or unsafe")
		}
		file := os.NewFile(uintptr(fileFD), name)
		info, e := file.Stat()
		if e != nil {
			file.Close()
			return nil, e
		}
		stat, ok := info.Sys().(*syscall.Stat_t)
		if !info.Mode().IsRegular() || !ok || stat.Nlink != 1 || info.Size() > remaining {
			file.Close()
			return nil, errors.New("artifact type or size rejected")
		}
		data, e := io.ReadAll(io.LimitReader(file, remaining+1))
		file.Close()
		if e != nil || int64(len(data)) > remaining {
			return nil, errors.New("artifact size rejected")
		}
		remaining -= int64(len(data))
		result[name] = data
	}
	return result, nil
}

// Build compiles the single allowlisted sketch with a fixed, provisioned command.
func (w *Worker) Build(ctx context.Context, source []byte) Result {
	return w.BuildTarget(ctx, source, "arduino:avr:uno")
}

func TargetLimit(target string) int {
	switch target {
	case "arduino:avr:mega":
		return 253952
	case "arduino:avr:uno":
		return 32256
	case "arduino:avr:nano:cpu=atmega328":
		return 30720
	default:
		return 0
	}
}
func (w *Worker) BuildTarget(ctx context.Context, source []byte, target string) Result {
	limit := TargetLimit(target)
	if limit == 0 {
		return Result{State: "unsupported_target"}
	}
	if _, err := os.Stat(toolchain + "/compile.sh"); err != nil {
		return Result{State: "toolchain_unavailable"}
	}
	result := w.run(ctx, source, []string{"/bin/bash", "/toolchain/compile.sh", target}, []string{"firmware.bin", "firmware.elf", "firmware.hex"})
	if result.State == "succeeded" {
		length := len(result.Artifacts["firmware.bin"])
		if length == 0 || length%2 != 0 || length > limit {
			return Result{State: "invalid_artifact", Diagnostics: "Firmware exceeds selected board profile or is malformed"}
		}
	}
	return result
}
