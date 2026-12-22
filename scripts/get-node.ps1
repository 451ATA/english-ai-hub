# Puts a portable Node.js into the .runtime folder of the project.
# Nothing is installed into Windows, so administrator rights are not needed.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$version = 'v26.15.1'
$sums = @{
  x64   = 'd2547f11d5f9b9d227c73ae32ce7c47ea9acfdf1fe77421268909c5e0c37de1e'
  arm64 = '41319cc1ed09ff2ec785fcc23343867d03e9479c5ebed3546a7fa50fb220729a'
}
$arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'x64' }
$name = "node-$version-win-$arch"
$root = Split-Path $PSScriptRoot -Parent
$target = Join-Path $root '.runtime'
$work = Join-Path $root '.runtime-download'

if ((Get-Culture).TwoLetterISOLanguageName -in 'ru', 'kk', 'uk', 'be', 'ky') {
  Write-Host "Скачиваю Node.js $version с nodejs.org, он нужен для работы сайта…"
} else {
  Write-Host "Downloading Node.js $version from nodejs.org, the site needs it…"
}
try {
  New-Item -ItemType Directory -Force $work | Out-Null
  $zip = Join-Path $work 'node.zip'
  Invoke-WebRequest "https://nodejs.org/dist/$version/$name.zip" -OutFile $zip -UseBasicParsing
  if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne $sums[$arch]) { throw 'The Node.js file came damaged. Start again.' }
  Expand-Archive $zip $work -Force
  Move-Item (Join-Path $work $name) $target
} catch {
  Write-Host $_.Exception.Message
  exit 1
} finally {
  Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
}