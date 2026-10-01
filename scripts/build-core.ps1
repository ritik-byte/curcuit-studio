$ErrorActionPreference = 'Stop'
$workspace = Split-Path -Parent $PSScriptRoot
$localCargo = Join-Path $workspace '.tools\cargo\bin\cargo.exe'
if (Test-Path -LiteralPath $localCargo) {
    $env:RUSTUP_HOME = Join-Path $workspace '.tools\rustup'
    $env:CARGO_HOME = Join-Path $workspace '.tools\cargo'
    $cargoCommand = $localCargo
} else {
    $cargoCommand = 'cargo'
}
& $cargoCommand build --manifest-path (Join-Path $workspace 'engines\simulation-rust\Cargo.toml') --release --target wasm32-unknown-unknown --offline
exit $LASTEXITCODE

