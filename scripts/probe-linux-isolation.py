#!/usr/bin/env python3
"""Trusted WSL2 isolation probes, not a firmware runner or complete sandbox gate."""
import configparser
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import select
import subprocess
import tempfile
import time
import uuid


def main():
    if os.getuid() != 0 or os.environ.get("WSL_DISTRO_NAME") != "CircuitStudioBuild":
        raise SystemExit("Run as root inside the dedicated CircuitStudioBuild distribution.")
    results = []

    def record(name, action):
        started = time.monotonic()
        try:
            detail = action()
            results.append({"name": name, "passed": True, "detail": detail,
                            "seconds": round(time.monotonic() - started, 3)})
        except Exception as error:
            results.append({"name": name, "passed": False, "error": str(error),
                            "seconds": round(time.monotonic() - started, 3)})

    def run_probe(source, runtime="10s", windows_probe=False, while_running=None):
        unit = "circuitstudio-probe-" + uuid.uuid4().hex
        properties = [
            "DynamicUser=yes", "NoNewPrivileges=yes", "MemoryMax=512M",
            "MemorySwapMax=0", "TasksMax=64", "CPUQuota=200%",
            "RuntimeMaxSec=" + runtime, "TimeoutStopSec=1s", "KillMode=control-group",
            "RestrictAddressFamilies=AF_UNIX AF_NETLINK",
        ]
        command = ["systemd-run", "--quiet", "--wait", "--pipe", "--unit=" + unit]
        command += ["--property=" + value for value in properties]
        command += [
            "/usr/bin/bwrap", "--unshare-all", "--unshare-user", "--disable-userns",
            "--new-session", "--die-with-parent", "--clearenv",
            "--setenv", "PATH", "/usr/bin:/bin", "--setenv", "HOME", "/work/home",
            "--ro-bind", "/usr", "/usr", "--symlink", "usr/bin", "/bin",
            "--symlink", "usr/lib", "/lib", "--symlink", "usr/lib64", "/lib64",
            "--proc", "/proc", "--dev", "/dev", "--remount-ro", "/dev",
            "--size", "134217728", "--tmpfs", "/work", "--dir", "/work/home",
            "--dir", "/work/tmp", "--symlink", "/work/tmp", "/tmp",
            "--chdir", "/work",
        ]
        if windows_probe:
            command += ["--ro-bind", "/var/lib/circuitstudio/cmd-probe.exe", "/windows-probe.exe"]
        command += ["--remount-ro", "/", "--cap-drop", "ALL",
                    "/usr/bin/python3", "-I", "-c", source]
        process = None
        try:
            # Inputs and output sizes of these synthetic probes are trusted and bounded.
            # This capture path must not be reused as a submitted-firmware supervisor.
            process = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
            if while_running:
                while_running(unit, process)
            stdout, stderr = process.communicate(timeout=20)
            completed = subprocess.CompletedProcess(command, process.returncode, stdout, stderr)
            state = subprocess.run(
                ["systemctl", "show", unit, "--property=Result", "--value"],
                capture_output=True, text=True, timeout=5).stdout.strip()
            return completed, state
        finally:
            subprocess.run(["systemctl", "stop", unit], capture_output=True, timeout=5)
            subprocess.run(["systemctl", "reset-failed", unit], capture_output=True, timeout=5)
            if process and process.poll() is None:
                process.kill()
                process.communicate(timeout=5)

    def active_cgroup(unit):
        deadline = time.monotonic() + 3
        while time.monotonic() < deadline:
            value = subprocess.run(["systemctl", "show", unit, "--property=ControlGroup", "--value"],
                                   capture_output=True, text=True, timeout=2).stdout.strip()
            if value:
                path = Path("/sys/fs/cgroup") / value.lstrip("/")
                if path.exists():
                    return path
            time.sleep(0.02)
        raise AssertionError("Job cgroup did not appear")

    def successful(source, **options):
        completed, _ = run_probe(source, **options)
        assert completed.returncode == 0, completed.stderr or completed.stdout
        return json.loads(completed.stdout)

    def host_settings():
        assert not Path("/mnt/c/Windows").exists(), "Windows C: drive is accessible"
        config = configparser.ConfigParser()
        config.read("/etc/wsl.conf")
        assert not config.getboolean("interop", "enabled"), "Interop configuration enabled"
        assert not os.environ.get("WSL_INTEROP"), "Interop environment socket exposed"
        controllers = Path("/sys/fs/cgroup/cgroup.controllers").read_text().split()
        assert {"cpu", "memory", "pids"} <= set(controllers), controllers
        return {"controllers": controllers, "windows_mount": False,
                "interop_configured_off": True,
                "binfmt_entry_present": Path("/proc/sys/fs/binfmt_misc/WSLInterop").exists()}

    def identity():
        value = successful('''
import json, os
from pathlib import Path
status = dict(line.split(":", 1) for line in Path("/proc/self/status").read_text().splitlines() if ":" in line)
print(json.dumps({"uid": os.getuid(), "caps": status["CapEff"].strip(),
                  "no_new_privs": status["NoNewPrivs"].strip(),
                  "processes": [p.name for p in Path("/proc").iterdir() if p.name.isdigit()]}))
''')
        assert value["uid"] != 0, value
        assert int(value["caps"], 16) == 0, value
        assert value["no_new_privs"] == "1", value
        assert len(value["processes"]) <= 4, value
        return value

    def filesystem():
        with tempfile.NamedTemporaryFile(prefix="circuitstudio-sentinel-", dir="/var/tmp") as sentinel:
            sentinel.write(b"synthetic host sentinel")
            sentinel.flush()
            source = '''
import errno, json
from pathlib import Path
for target in TARGETS:
    assert not Path(target).exists(), target
for target in ["/usr/circuitstudio-write-probe", "/escape", "/dev/scratch"]:
    try:
        Path(target).write_bytes(b"forbidden")
    except OSError as error:
        assert error.errno in (errno.EROFS, errno.EACCES), (target, error.errno)
    else:
        raise AssertionError("write succeeded: " + target)
Path("/work/allowed").write_bytes(b"private scratch")
print(json.dumps({"outside_paths_hidden": True, "root_usr_dev_readonly": True, "scratch_writable": True}))
'''.replace("TARGETS", repr([sentinel.name, "/mnt/c", "/root", "/home", "/run",
                              "/proc/1/root" + sentinel.name]))
            return successful(source)

    def network():
        return successful('''
import errno, json, socket
attempts = 0
for family in (socket.AF_INET, socket.AF_INET6, socket.AF_VSOCK):
    for kind in (socket.SOCK_STREAM, socket.SOCK_DGRAM):
        try:
            connection = socket.socket(family, kind)
        except OSError as error:
            assert error.errno in (errno.EAFNOSUPPORT, errno.EPERM, errno.EACCES), error
            attempts += 1
        else:
            connection.close()
            raise AssertionError("Internet socket creation succeeded")
print(json.dumps({"denied_socket_types": attempts}))
''')

    def windows_execution():
        assert Path("/var/lib/circuitstudio/cmd-probe.exe").exists(), "Stage the trusted Windows cmd.exe probe first"
        return successful('''
import errno, json, subprocess
try:
    result = subprocess.run(["/windows-probe.exe", "/c", "exit", "23"],
                            capture_output=True, text=True, timeout=3)
except OSError as error:
    assert error.errno in (errno.ENOENT, errno.ENOEXEC, errno.EACCES, errno.EPERM), error
    detail = {"windows_execution_denied": True, "errno": error.errno}
else:
    assert result.returncode != 23, "Windows command executed outside the sandbox"
    assert result.returncode != 0, "Unexpected successful Windows command"
    detail = {"windows_execution_denied": True, "exit_code": result.returncode,
              "diagnostic": result.stderr.strip()[:512]}
print(json.dumps(detail))
''', windows_probe=True)

    def scratch():
        return successful('''
import errno, json, os
from pathlib import Path
stats = os.statvfs("/work")
assert stats.f_blocks * stats.f_frsize == 128 * 1024 * 1024
written = 0
try:
    with open("/work/quota-probe", "wb", buffering=0) as output:
        for _ in range(129):
            written += output.write(b"x" * (1024 * 1024))
except OSError as error:
    assert error.errno == errno.ENOSPC, error
else:
    raise AssertionError("Scratch quota not enforced")
assert written <= 128 * 1024 * 1024
Path("/work/quota-probe").unlink()
print(json.dumps({"scratch_bytes": stats.f_blocks * stats.f_frsize, "enospc": True}))
''')

    def memory():
        completed, state = run_probe('blocks = [bytearray(1024 * 1024) for _ in range(600)]')
        assert completed.returncode != 0, "600 MiB allocation escaped the 512 MiB limit"
        assert state == "oom-kill", {"unit_result": state, "stderr": completed.stderr}
        return {"unit_result": state, "exit_code": completed.returncode}

    def processes():
        return successful('''
import errno, json, os, signal, time
children = []
limited = False
try:
    for _ in range(128):
        try:
            pid = os.fork()
        except OSError as error:
            assert error.errno == errno.EAGAIN, error
            limited = True
            break
        if pid == 0:
            time.sleep(12)
            os._exit(0)
        children.append(pid)
    assert limited and len(children) < 64, len(children)
finally:
    for pid in children:
        os.kill(pid, signal.SIGKILL)
    for pid in children:
        os.waitpid(pid, 0)
print(json.dumps({"children_started": len(children), "process_limit_enforced": limited}))
''')

    def timeout():
        started = time.monotonic()
        completed, state = run_probe('''
import os, signal, time
signal.signal(signal.SIGTERM, signal.SIG_IGN)
os.fork()
time.sleep(12)
''', runtime="1s")
        elapsed = time.monotonic() - started
        assert completed.returncode != 0 and state == "timeout", (completed.returncode, state)
        assert elapsed < 7, elapsed
        return {"unit_result": state, "elapsed_seconds": round(elapsed, 3)}

    def cpu_and_limits():
        evidence = {}

        def inspect(unit, process):
            group = active_cgroup(unit)
            for filename, expected in [("memory.max", "536870912"), ("memory.swap.max", "0"),
                                       ("pids.max", "64")]:
                actual = (group / filename).read_text().strip()
                assert actual == expected, (filename, actual)
                evidence[filename] = actual
            quota, period = map(int, (group / "cpu.max").read_text().split())
            assert quota / period <= 2, (quota, period)
            time.sleep(1)
            stats = dict(line.split() for line in (group / "cpu.stat").read_text().splitlines())
            assert int(stats["nr_throttled"]) > 0, stats
            evidence.update({"cpu_quota": quota, "cpu_period": period,
                             "throttled_periods": int(stats["nr_throttled"])})

        completed, _ = run_probe('''
import os, time
children = []
for _ in range(3):
    child = os.fork()
    if child == 0:
        break
    children.append(child)
deadline = time.monotonic() + 3
while time.monotonic() < deadline:
    pass
if child == 0:
    os._exit(0)
for child in children:
    os.waitpid(child, 0)
''', while_running=inspect)
        assert completed.returncode == 0, completed.stderr
        return evidence

    def cancellation():
        evidence = {}

        def cancel(unit, process):
            group = active_cgroup(unit)
            ready, _, _ = select.select([process.stdout], [], [], 3)
            assert ready and process.stdout.readline().strip() == "READY", "Probe did not start"
            pids = (group / "cgroup.procs").read_text().split()
            started = time.monotonic()
            stopped = subprocess.run(["systemctl", "stop", unit], capture_output=True, timeout=5)
            elapsed = time.monotonic() - started
            assert stopped.returncode == 0, stopped.stderr
            assert elapsed < 3, elapsed
            assert not group.exists() or not (group / "cgroup.procs").read_text().strip()
            evidence.update({"processes_before_stop": len(pids), "cgroup_empty": True,
                             "stop_seconds": round(elapsed, 3)})

        completed, _ = run_probe('''
import os, signal, time
signal.signal(signal.SIGTERM, signal.SIG_IGN)
child = os.fork()
if child != 0:
    print("READY", flush=True)
time.sleep(12)
''', while_running=cancel)
        # systemd-run can return 0 for an intentional systemctl stop. The product
        # supervisor must track cancellation independently of launcher exit status.
        evidence["launcher_exit_code"] = completed.returncode
        evidence["requires_explicit_cancelled_state"] = True
        return evidence

    for name, action in [("host_settings", host_settings), ("identity", identity),
                         ("filesystem", filesystem), ("network", network),
                         ("windows_execution", windows_execution),
                         ("scratch", scratch), ("memory", memory),
                         ("processes", processes), ("timeout", timeout),
                         ("cpu_and_limits", cpu_and_limits), ("cancellation", cancellation)]:
        record(name, action)
    report = {"scope": "Trusted synthetic preflight; full build acceptance remains pending",
              "recorded_at": datetime.now(timezone.utc).isoformat(),
              "kernel": os.uname().release, "results": results,
              "passed": all(result["passed"] for result in results)}
    print(json.dumps(report, indent=2))
    raise SystemExit(0 if report["passed"] else 1)


main()
