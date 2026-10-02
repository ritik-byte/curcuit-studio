$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    & node scripts/generate-robotics-fixtures.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Could not generate robotics sketches.' }
    $linuxRoot = '\\wsl.localhost\CircuitStudioBuild\var\lib\circuitstudio\workspace'
    & wsl.exe -d CircuitStudioBuild -u root --cd / --exec mkdir -p /var/lib/circuitstudio/workspace
    if ($LASTEXITCODE -ne 0) { throw 'Cannot access the Linux builder.' }
    Copy-Item -LiteralPath 'services\build-worker' -Destination $linuxRoot -Recurse -Force
    $baseArgs = @('-d','CircuitStudioBuild','-u','root','--cd','/var/lib/circuitstudio/workspace/build-worker','--exec')
    $formatting = & wsl.exe @baseArgs /opt/circuitstudio/host/go/bin/gofmt -l .
    if ($LASTEXITCODE -ne 0 -or $formatting) { throw ('Go formatting required: ' + ($formatting -join ', ')) }
    & wsl.exe @baseArgs env CGO_ENABLED=1 GOTOOLCHAIN=local GOPROXY=off GOSUMDB=off /opt/circuitstudio/host/go/bin/go vet ./...
    if ($LASTEXITCODE -ne 0) { throw 'Go vet failed.' }
    $events = & wsl.exe @baseArgs env CGO_ENABLED=1 GOTOOLCHAIN=local GOPROXY=off GOSUMDB=off /opt/circuitstudio/host/go/bin/go test -race -count=1 -json ./...
    $testExit = $LASTEXITCODE
    $events | Set-Content -LiteralPath 'docs\evidence\build-worker-tests.jsonl' -Encoding UTF8
    if ($testExit -ne 0) { $events | Select-Object -Last 25; throw 'Go build-worker tests failed.' }
    Copy-Item -LiteralPath (Join-Path $linuxRoot 'build-worker\testdata\compiled\build-evidence.json') -Destination 'docs\evidence\firmware-builds.json'
    foreach ($fixture in @('blink','button','analog-uno','analog-nano','servo','stepper','relay')) {
        Copy-Item -LiteralPath (Join-Path $linuxRoot ('build-worker\testdata\compiled\'+$fixture)) -Destination 'tests\fixtures\compiled' -Recurse -Force
    }
    $passed = @($events | ForEach-Object { $_ | ConvertFrom-Json } | Where-Object { $_.Action -eq 'pass' -and $_.Test })
    Write-Output ('Go vet and race-enabled tests passed; ' + $passed.Count + ' test/subtest results. Ten clean builds per fixture recorded.')
} finally { Pop-Location }
