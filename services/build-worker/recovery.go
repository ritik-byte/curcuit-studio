package buildworker

import (
	"errors"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"syscall"
)

var jobName = regexp.MustCompile(`^job-[0-9a-f]{32}$`)

func (w *Worker) lockRoot() (*os.File, error) {
	if err := os.MkdirAll(w.root, 0755); err != nil {
		return nil, err
	}
	fd, err := syscall.Open(filepath.Join(w.root, ".worker.lock"), syscall.O_CREAT|syscall.O_RDWR|syscall.O_NOFOLLOW|syscall.O_CLOEXEC, 0600)
	if err != nil {
		return nil, err
	}
	file := os.NewFile(uintptr(fd), "worker lock")
	if err = syscall.Flock(fd, syscall.LOCK_EX|syscall.LOCK_NB); err != nil {
		file.Close()
		return nil, err
	}
	return file, nil
}

func (w *Worker) Recover() error {
	w.mu.Lock()
	defer w.mu.Unlock()
	lock, err := w.lockRoot()
	if err != nil {
		return err
	}
	defer lock.Close()
	return w.recoverLocked()
}

func (w *Worker) recoverLocked() error {
	entries, err := os.ReadDir(w.root)
	if err != nil {
		return err
	}
	for _, entry := range entries {
		if !jobName.MatchString(entry.Name()) {
			continue
		}
		job := filepath.Join(w.root, entry.Name())
		info, err := os.Lstat(job)
		if err != nil {
			return err
		}
		stat, ok := info.Sys().(*syscall.Stat_t)
		if !info.IsDir() || info.Mode()&os.ModeSymlink != 0 || !ok || stat.Uid != 0 || info.Mode().Perm()&0022 != 0 {
			return errors.New("unsafe recovery directory")
		}
		unit := "circuitstudio-build-" + strings.TrimPrefix(entry.Name(), "job-")
		if _, err = control("stop", unit); err != nil {
			if state, _ := control("show", unit, "--property=LoadState", "--value"); state != "not-found" {
				return err
			}
		}
		group, _ := control("show", unit, "--property=ControlGroup", "--value")
		if group != "" {
			if pids, e := os.ReadFile(filepath.Join("/sys/fs/cgroup", group, "cgroup.procs")); e == nil && len(strings.TrimSpace(string(pids))) > 0 {
				return errors.New("recovery cgroup still populated")
			}
		}
		work := filepath.Join(job, "work")
		if info, e := os.Lstat(work); e == nil && info.Mode()&os.ModeSymlink != 0 {
			return errors.New("unsafe recovery mount")
		}
		if err = syscall.Unmount(work, 0); err != nil && err != syscall.EINVAL && err != syscall.ENOENT {
			return err
		}
		if err = os.RemoveAll(job); err != nil {
			return err
		}
		_, _ = control("reset-failed", unit)
	}
	return nil
}
