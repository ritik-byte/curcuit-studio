package buildworker

import (
	"context"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"testing"
	"time"
)

func TestSupervisorLockNotInherited(t *testing.T) {
	lock, err := New(workspace(t)).lockRoot()
	if err != nil {
		t.Fatal(err)
	}
	defer lock.Close()
	flags, _, errno := syscall.Syscall(syscall.SYS_FCNTL, lock.Fd(), syscall.F_GETFD, 0)
	if errno != 0 || flags&syscall.FD_CLOEXEC == 0 {
		t.Fatal("supervisor lock can survive in a child process")
	}
}

func TestCrashHelper(t *testing.T) {
	if os.Getenv("CS_CRASH_HELPER") != "yes" {
		return
	}
	New(os.Getenv("CS_JOB_ROOT")).run(context.Background(), []byte("import os,time\nos.fork()\ntime.sleep(30)"), []string{"/usr/bin/python3", "-I", "/input/sketch.ino"}, nil)
}

func TestSupervisorCrashRecovery(t *testing.T) {
	root := workspace(t)
	child := exec.Command(os.Args[0], "-test.run=^TestCrashHelper$")
	child.Env = append(os.Environ(), "CS_CRASH_HELPER=yes", "CS_JOB_ROOT="+root)
	if err := child.Start(); err != nil {
		t.Fatal(err)
	}
	defer func() {
		if child.Process != nil {
			child.Process.Kill()
		}
	}()
	deadline := time.Now().Add(5 * time.Second)
	unit := ""
	for time.Now().Before(deadline) {
		files, _ := os.ReadDir(root)
		for _, entry := range files {
			if strings.HasPrefix(entry.Name(), "job-") {
				candidate := "circuitstudio-build-" + strings.TrimPrefix(entry.Name(), "job-")
				if state, _ := control("show", candidate, "--property=ActiveState", "--value"); state == "active" {
					unit = candidate
				}
			}
		}
		if unit != "" {
			break
		}
		time.Sleep(20 * time.Millisecond)
	}
	if unit == "" {
		t.Fatal("job did not start")
	}
	if err := child.Process.Kill(); err != nil {
		t.Fatal(err)
	}
	child.Wait()
	if err := New(root).Recover(); err != nil {
		t.Fatal(err)
	}
	if files, _ := filepath.Glob(filepath.Join(root, "job-*")); len(files) != 0 {
		t.Fatal("orphan job remains")
	}
	if state, _ := control("show", unit, "--property=ActiveState", "--value"); state == "active" {
		t.Fatal("orphan process group remains")
	}
}
