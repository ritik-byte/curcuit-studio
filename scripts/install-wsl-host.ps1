#Requires -RunAsAdministrator
# The user selected local WSL2. Install the verified Microsoft host package only.
# No automatic reboot, distro deletion, or changes to existing WSL distributions.
$ErrorActionPreference = 'Stop'
$workspace = Split-Path -Parent $PSScriptRoot
$wslTools = Join-Path $workspace '.tools\wsl'
$installer = Join-Path $wslTools 'wsl.3.0.1.0.x64.msi'
$resultPath = Join-Path $wslTools 'host-install-result.json'
$logPath = Join-Path $wslTools 'host-install.log'
$result = [ordered]@{
    startedAt = (Get-Date).ToUniversalTime().ToString('o')
    status = 'starting'
    version = '3.0.1'
    exitCode = $null
    rebootRequired = $false
    error = $null
}
try {
    $expected = '28b1a0d013640a2ac95898ea705fa186e5b4ff767a1c1b49257161bc106599c6'
    if ((Get-FileHash -LiteralPath $installer -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expected) {
        throw 'WSL installer checksum mismatch.'
    }
    $signature = Get-AuthenticodeSignature -LiteralPath $installer
    if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'O=Microsoft Corporation') {
        throw 'WSL installer signature verification failed.'
    }
    $result.status = 'installing'
    $result | ConvertTo-Json | Set-Content -LiteralPath $resultPath -Encoding UTF8
    $arguments = @('/i', ('"' + $installer + '"'), '/qn', '/norestart', '/L*v', ('"' + $logPath + '"'))
    $installation = Start-Process -FilePath 'msiexec.exe' -ArgumentList $arguments -WindowStyle Hidden -Wait -PassThru
    $result.exitCode = $installation.ExitCode
    $result.rebootRequired = $installation.ExitCode -eq 3010
    if ($installation.ExitCode -notin @(0, 3010)) {
        throw ('WSL MSI failed with exit code ' + $installation.ExitCode + '; see host-install.log.')
    }
    $result.status = 'installed'
} catch {
    $result.status = 'failed'
    $result.error = $_.Exception.Message
} finally {
    $result.finishedAt = (Get-Date).ToUniversalTime().ToString('o')
    $result | ConvertTo-Json | Set-Content -LiteralPath $resultPath -Encoding UTF8
}
if ($result.status -eq 'failed') { exit 1 }
if ($result.rebootRequired) { exit 3010 }

