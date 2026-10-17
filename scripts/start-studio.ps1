$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    & wsl.exe -d CircuitStudioBuild --exec test -x /usr/bin/ngspice
    if ($LASTEXITCODE -ne 0) { & "$PSScriptRoot\install-analog-engine.ps1" }
    & "$PSScriptRoot\build-core.ps1"
    if ($LASTEXITCODE -ne 0) { throw 'Rust core build failed.' }
    & node scripts/build-web.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Web build failed.' }
    $linuxRoot = '\\wsl.localhost\CircuitStudioBuild\var\lib\circuitstudio'
    & wsl.exe -d CircuitStudioBuild -u root --cd / --exec mkdir -p /var/lib/circuitstudio/app /var/lib/circuitstudio/workspace
    if ($LASTEXITCODE -ne 0) { throw 'WSL2 builder unavailable.' }
    Copy-Item -Path '.tools\web\*' -Destination (Join-Path $linuxRoot 'app') -Force
    Copy-Item -LiteralPath 'services\build-worker' -Destination (Join-Path $linuxRoot 'workspace') -Recurse -Force
    & wsl.exe -d CircuitStudioBuild -u root --cd /var/lib/circuitstudio/workspace/build-worker --exec env GOTOOLCHAIN=local GOPROXY=off GOSUMDB=off /opt/circuitstudio/host/go/bin/go build -o /var/lib/circuitstudio/studio ./cmd/studio
    if ($LASTEXITCODE -ne 0) { throw 'Go build failed.' }
    & wsl.exe -d CircuitStudioBuild -u root --cd / --exec systemctl is-active --quiet circuitstudio-app.service
    if ($LASTEXITCODE -eq 0) {
        Write-Output 'Circuit Studio is already running. Stop it with scripts/stop-studio.ps1 before starting the rebuilt server.'
    } else {
        # --wait keeps a Windows WSL client alive: systemd services alone do not
        # prevent WSL from shutting down an otherwise idle distribution.
        $argsList = @('-d','CircuitStudioBuild','-u','root','--cd','/','--exec','systemd-run','--unit=circuitstudio-app','--wait','--collect','--property=KillMode=control-group','--property=TimeoutStopSec=10','/var/lib/circuitstudio/studio')
        $proc = Start-Process -FilePath 'wsl.exe' -ArgumentList $argsList -WindowStyle Hidden -PassThru -RedirectStandardOutput '.tools\studio-launch.out.log' -RedirectStandardError '.tools\studio-launch.err.log'
        $proc.Id | Set-Content -LiteralPath '.tools\studio-launch.pid'
        $ready = $false
        for ($attempt = 0; $attempt -lt 40; $attempt++) {
            try { $response = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8787' -TimeoutSec 1; if ($response.StatusCode -eq 200) { $ready = $true; break } } catch {}
            Start-Sleep -Milliseconds 250
        }
        if (-not $ready) { throw 'Local server did not become ready. See .tools/studio-launch.err.log and the WSL service journal.' }
    }
    Write-Output 'Open http://127.0.0.1:8787 in Chrome or Edge.'
} finally { Pop-Location }
