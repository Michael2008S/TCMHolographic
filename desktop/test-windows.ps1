# Run only on a disposable Windows test machine. Never take over an existing installation.
$ErrorActionPreference = 'Stop'
$installer = Get-Item 'release/win32-x64/*-setup.exe'
$folder = Join-Path $env:LOCALAPPDATA 'Programs/guanluo'
if (Test-Path $folder) { throw 'Existing installation found. Use a clean test VM.' }
function Invoke-TestProcess($path, $arguments) {
  $process = Start-Process -FilePath $path -ArgumentList $arguments -PassThru
  if (-not $process.WaitForExit(180000)) { throw "Timed out running $path" }
  if ($process.ExitCode -ne 0) { throw "Process failed $path ($($process.ExitCode))" }
}
Invoke-TestProcess $installer.FullName '/S'
$exe = Join-Path $folder 'GuanLuo.exe'
if (-not (Test-Path $exe)) { throw 'Application missing after install' }
Invoke-TestProcess $exe '--smoke-test'
node desktop/test-profile.mjs $exe before
if ($LASTEXITCODE -ne 0) { throw 'Initial user profile test failed' }
Start-Sleep -Seconds 2
if (Get-NetTCPConnection -LocalPort 4187 -State Listen -ErrorAction SilentlyContinue) { throw 'Child process left listening' }
Invoke-TestProcess $installer.FullName '/S'
Invoke-TestProcess $exe '--smoke-test'
node desktop/test-profile.mjs $exe after
if ($LASTEXITCODE -ne 0) { throw 'Profile did not survive reinstall' }
$uninstaller = Get-Item "$folder/Uninstall*.exe"
Invoke-TestProcess $uninstaller.FullName '/S'
for ($i=0; $i -lt 45 -and (Test-Path $exe); $i++) { Start-Sleep -Seconds 1 }
if (Test-Path $exe) { throw 'Application still installed' }
Write-Output 'Windows install, launch, reinstall and uninstall passed'
