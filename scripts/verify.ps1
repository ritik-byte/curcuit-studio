$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    & "$PSScriptRoot\build-core.ps1"
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    npm.cmd run typecheck
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    npm.cmd test
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    npm.cmd run test:core
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    $localCargo = Join-Path (Get-Location) '.tools\cargo\bin\cargo.exe'
    $cargoCommand = if (Test-Path -LiteralPath $localCargo) { $localCargo } else { 'cargo' }
    & $cargoCommand fmt --manifest-path engines/simulation-rust/Cargo.toml --check
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    & $cargoCommand clippy --manifest-path engines/simulation-rust/Cargo.toml --target wasm32-unknown-unknown --offline -- -D warnings
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    npm.cmd audit --audit-level=moderate
    exit $LASTEXITCODE
} finally {
    Pop-Location
}

