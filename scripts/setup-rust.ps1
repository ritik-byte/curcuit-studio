# Workspace-local installation; no machine PATH changes or administrator rights.
$ErrorActionPreference = 'Stop'
$workspace = Split-Path -Parent $PSScriptRoot
$toolsPath = Join-Path $workspace '.tools'
New-Item -ItemType Directory -Path $toolsPath -Force | Out-Null
$installer = Join-Path $toolsPath 'rustup-init.exe'
$expected = '6d5b5709addc0122c916d8c810da8d8a7b086a5d64fa805ef404d506392aadc8'
if (!(Test-Path -LiteralPath $installer)) {
    Invoke-WebRequest -UseBasicParsing -Uri 'https://static.rust-lang.org/rustup/archive/1.29.1/x86_64-pc-windows-gnu/rustup-init.exe' -OutFile $installer
}
if ((Get-FileHash -LiteralPath $installer -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expected) {
    throw 'Rustup installer checksum mismatch; refuse execution.'
}
$env:RUSTUP_HOME = Join-Path $toolsPath 'rustup'
$env:CARGO_HOME = Join-Path $toolsPath 'cargo'
& $installer -y --no-modify-path --profile minimal --default-host x86_64-pc-windows-gnu --default-toolchain 1.98.1 --target wasm32-unknown-unknown --component rustfmt --component clippy
exit $LASTEXITCODE

