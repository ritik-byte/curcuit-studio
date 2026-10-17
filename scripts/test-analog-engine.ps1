$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    $backendRoot = '\\wsl.localhost\CircuitStudioBuild\var\lib\circuitstudio\workspace'
    & wsl.exe -d CircuitStudioBuild -u root --exec mkdir -p /var/lib/circuitstudio/workspace
    if ($LASTEXITCODE -ne 0) { throw 'Dedicated builder is unavailable.' }
    Copy-Item -LiteralPath services/build-worker -Destination $backendRoot -Recurse -Force
    & wsl.exe -d CircuitStudioBuild --cd /var/lib/circuitstudio/workspace/build-worker --exec env GOTOOLCHAIN=local GOPROXY=off GOSUMDB=off /opt/circuitstudio/host/go/bin/go test ./analog ./api
    if ($LASTEXITCODE -ne 0) { throw 'Analog engine or API verification failed.' }
} finally { Pop-Location }
