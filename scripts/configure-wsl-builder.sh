#!/bin/bash
set -euo pipefail

[[ ${WSL_DISTRO_NAME:-} == CircuitStudioBuild ]] || {
  echo 'Refusing to configure a different distribution.' >&2
  exit 1
}
[[ $(id -u) == 0 ]] || { echo 'Run as the distribution root user.' >&2; exit 1; }

install -d -m 0755 /var/lib/circuitstudio
if [[ ! -e /var/lib/circuitstudio/wsl.conf.before ]]; then
  cp /etc/wsl.conf /var/lib/circuitstudio/wsl.conf.before
fi
cat > /etc/wsl.conf <<'CONFIG'
[boot]
systemd=true

[automount]
enabled=false
mountFsTab=false

[interop]
enabled=false
appendWindowsPath=false
CONFIG

apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install --yes --no-install-recommends bubblewrap=0.9.0-1ubuntu0.3
dpkg-query -W bubblewrap python3 systemd > /var/lib/circuitstudio/isolation-packages.txt
cat /var/lib/circuitstudio/isolation-packages.txt
echo 'Configuration written. Terminate and restart only CircuitStudioBuild to apply WSL settings.'
exit 0
