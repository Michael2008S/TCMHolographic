# Run only on a disposable Windows test machine. Never take over an existing installation.
$ErrorActionPreference = 'Stop'
$arch = (node -p "process.arch")
if ($arch -notin @('x64', 'arm64')) { throw 'Unsupported Windows CPU' }
$installer = @(Get-Item "release/win32-$arch/*-win-$arch-setup.exe")
if ($installer.Count -ne 1) { throw 'Expected one installer for this runner' }
$installer = $installer[0]
$testedHash = (Get-FileHash -LiteralPath $installer.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
$folder = Join-Path $env:LOCALAPPDATA 'Programs/guanluo'
if (Test-Path $folder) { throw 'Existing installation found. Use a clean test VM.' }
function Test-GuanLuoInstallation {
  if ((Get-FileHash -LiteralPath $installer.FullName -Algorithm SHA256).Hash -ne $testedHash) { throw 'Installer changed during testing' }
  node desktop/collect.mjs --installed $folder
  if ($LASTEXITCODE -ne 0) { throw 'Installed page differs from this build' }
}
function Invoke-TestProcess($path, $arguments) {
  $process = Start-Process -FilePath $path -ArgumentList $arguments -PassThru
  if (-not $process.WaitForExit(180000)) { throw "Timed out running $path" }
  if ($process.ExitCode -ne 0) { throw "Process failed $path ($($process.ExitCode))" }
}
Invoke-TestProcess $installer.FullName '/S'
$exe = Join-Path $folder 'GuanLuo.exe'
if (-not (Test-Path $exe)) { throw 'Application missing after install' }
Test-GuanLuoInstallation
Invoke-TestProcess $exe '--smoke-test'
Start-Sleep -Seconds 2
if (Get-NetTCPConnection -LocalPort 4187 -State Listen -ErrorAction SilentlyContinue) { throw 'Child process left listening' }
node desktop/test-profile.mjs $exe before
if ($LASTEXITCODE -ne 0) { throw 'Failed to save profile' }
Invoke-TestProcess $installer.FullName '/S'
Test-GuanLuoInstallation
Invoke-TestProcess $exe '--smoke-test'
node desktop/test-profile.mjs $exe after
if ($LASTEXITCODE -ne 0) { throw 'Failed to restore profile' }
$uninstaller = Get-Item "$folder/Uninstall*.exe"
Invoke-TestProcess $uninstaller.FullName '/S'
for ($i=0; $i -lt 45 -and (Test-Path $exe); $i++) { Start-Sleep -Seconds 1 }
if (Test-Path $exe) { throw 'Application still installed' }
Set-Content -LiteralPath "release/win32-$arch/tested.sha256" -Value $testedHash -Encoding ascii
Write-Output 'Windows install, launch, reinstall and uninstall passed'
