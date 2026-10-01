# Install only the dedicated, checksum-pinned Phase 0 Linux distribution.
# Run as the normal Windows user whose WSL registration should own the builder.
$ErrorActionPreference = 'Stop'
$workspace = Split-Path -Parent $PSScriptRoot
$image = Join-Path $workspace '.tools\wsl\ubuntu-24.04.5-wsl-amd64.wsl'
$distro = 'CircuitStudioBuild'
$expected = 'bb415d824822c4b878125729af451a5d18fb13d1cf5cbed9a7393ad64ac6039e'

if (-not (Test-Path -LiteralPath $image -PathType Leaf)) {
    throw 'Download the pinned Ubuntu image first; see docs/LOCAL_BUILDER.md.'
}
if ((Get-FileHash -LiteralPath $image -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expected) {
    throw 'Ubuntu distribution checksum mismatch. Installation was not attempted.'
}
$names = & wsl.exe --list --quiet 2>&1
if ($LASTEXITCODE -ne 0) { throw 'Unable to inspect existing WSL distributions.' }
$names = @($names | ForEach-Object { $_.ToString().Replace([string][char]0, '').Trim() })
if ($names -contains $distro) {
    throw 'CircuitStudioBuild already exists. Inspect it instead of reinstalling or deleting it.'
}

& wsl.exe --install --from-file $image --name $distro --version 2 --no-launch 2>&1 |
    ForEach-Object { $_.ToString().Replace([string][char]0, '') }
if ($LASTEXITCODE -ne 0) { throw ('WSL distribution installation failed: ' + $LASTEXITCODE) }

& wsl.exe --list --verbose 2>&1 |
    ForEach-Object { $_.ToString().Replace([string][char]0, '') }
if ($LASTEXITCODE -ne 0) { throw 'Unable to verify registered distribution.' }
