$ErrorActionPreference = 'Stop'
& wsl.exe -d CircuitStudioBuild -u root --cd / --exec systemctl stop circuitstudio-app.service
if ($LASTEXITCODE -ne 0) { throw 'Could not stop circuitstudio-app.service.' }
Write-Output 'Circuit Studio stopped.'
