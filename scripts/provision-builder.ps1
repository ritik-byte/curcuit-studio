$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    & wsl.exe -d CircuitStudioBuild -u root --cd / --exec mkdir -p /var/lib/circuitstudio/provisioning
    if ($LASTEXITCODE -ne 0) { throw 'Install the dedicated WSL2 builder first.' }
    $stage = '\\wsl.localhost\CircuitStudioBuild\var\lib\circuitstudio\provisioning'
    foreach ($path in @('scripts/install-arduino-libraries.py','config/arduino-libraries.lock.json','scripts/setup-linux-tools.py','scripts/setup-linux-builtins.py','scripts/audit-linux-tools.py','scripts/compile-arduino.sh','config/linux-tools.lock.json','config/arduino-package-index.json')) {
        Copy-Item -LiteralPath $path -Destination $stage -Force
    }
    foreach ($script in @('setup-linux-tools.py','setup-linux-builtins.py','install-arduino-libraries.py','audit-linux-tools.py')) {
        & wsl.exe -d CircuitStudioBuild -u root --cd /var/lib/circuitstudio/provisioning --exec python3 $script
        if ($LASTEXITCODE -ne 0) { throw ('Provisioning failed: '+$script) }
    }
    Copy-Item -LiteralPath '\\wsl.localhost\CircuitStudioBuild\opt\circuitstudio\toolchain-audit.json' -Destination docs/evidence/linux-toolchain-audit.json -Force
    Write-Output 'The pinned Linux toolchain is ready. Run scripts/verify-build-worker.ps1 before accepting builds.'
} finally { Pop-Location }
