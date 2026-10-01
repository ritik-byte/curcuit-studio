# Run trusted, bounded isolation probes in the dedicated WSL2 distribution.
# This does not compile firmware or replace full build-supervisor acceptance.
$ErrorActionPreference = 'Stop'
$workspace = Split-Path -Parent $PSScriptRoot
$linuxDirectory = '\\wsl.localhost\CircuitStudioBuild\var\lib\circuitstudio'
$probePath = Join-Path $PSScriptRoot 'probe-linux-isolation.py'
$windowsProbe = Join-Path $env:WINDIR 'System32\cmd.exe'
$signature = Get-AuthenticodeSignature -LiteralPath $windowsProbe
if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'O=Microsoft Corporation') {
    throw 'Windows execution probe must be a valid Microsoft-signed system executable.'
}
& wsl.exe -d CircuitStudioBuild -u root --cd / --exec test -d /var/lib/circuitstudio
if ($LASTEXITCODE -ne 0) { throw 'Configure the dedicated builder first.' }
Copy-Item -LiteralPath $windowsProbe -Destination (Join-Path $linuxDirectory 'cmd-probe.exe')
Copy-Item -LiteralPath $probePath -Destination (Join-Path $linuxDirectory 'probe-linux-isolation.py')
& wsl.exe -d CircuitStudioBuild -u root --cd / --exec chmod 555 /var/lib/circuitstudio/cmd-probe.exe
if ($LASTEXITCODE -ne 0) { throw 'Unable to stage the trusted execution probe.' }
$output = & wsl.exe -d CircuitStudioBuild -u root --cd / --exec python3 -I /var/lib/circuitstudio/probe-linux-isolation.py
$probeExit = $LASTEXITCODE
$report = ($output -join "`n") | ConvertFrom-Json
$report | Add-Member -NotePropertyName probe_sha256 -NotePropertyValue (Get-FileHash -LiteralPath $probePath -Algorithm SHA256).Hash.ToLowerInvariant()
$report | Add-Member -NotePropertyName windows_probe_sha256 -NotePropertyValue (Get-FileHash -LiteralPath $windowsProbe -Algorithm SHA256).Hash.ToLowerInvariant()
$report | ConvertTo-Json -Depth 12 | Set-Content -LiteralPath (Join-Path $workspace 'docs\evidence\wsl-isolation-preflight.json') -Encoding UTF8
$report.results | Select-Object name,passed,seconds,error | Format-Table -AutoSize
if ($probeExit -ne 0 -or -not $report.passed) { throw 'Linux isolation preflight failed; inspect the evidence JSON.' }
Write-Output ('Passed ' + $report.results.Count + ' trusted isolation probes. Full build acceptance remains pending.')
