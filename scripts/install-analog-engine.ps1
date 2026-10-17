$ErrorActionPreference = 'Stop'
# Install only inside the dedicated local builder distribution.
& wsl.exe -d CircuitStudioBuild -u root --exec apt-get update -qq
if ($LASTEXITCODE -ne 0) { throw 'Could not refresh packages in CircuitStudioBuild.' }
& wsl.exe -d CircuitStudioBuild -u root --exec apt-get install -y --no-install-recommends ngspice=42+ds-3build1
if ($LASTEXITCODE -ne 0) { throw 'Could not install the validated ngspice package.' }
& wsl.exe -d CircuitStudioBuild --exec ngspice --version
& wsl.exe -d CircuitStudioBuild --exec prlimit --version
if ($LASTEXITCODE -ne 0) { throw 'prlimit is required to bound analog analyses.' }
& wsl.exe -d CircuitStudioBuild --exec bwrap --version
if ($LASTEXITCODE -ne 0) { throw 'The existing builder bubblewrap sandbox is required for analog analyses.' }
