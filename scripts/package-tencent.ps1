$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$releaseRoot = Join-Path $root "release\tencent-cloud"
$siteDir = Join-Path $releaseRoot "site"
$zipPath = Join-Path $releaseRoot "battery-literature-knowledge-dashboard.tencent.zip"
$manifestPath = Join-Path $releaseRoot "manifest.txt"

Set-Location $root

Write-Host "Building Vite app for Tencent Cloud static hosting..."
npm run build

if (Test-Path $releaseRoot) {
  Remove-Item -LiteralPath $releaseRoot -Recurse -Force
}

New-Item -ItemType Directory -Force -Path $siteDir | Out-Null
Copy-Item -Path (Join-Path $root "dist\*") -Destination $siteDir -Recurse -Force
Copy-Item -Path (Join-Path $root "deploy\tencent-cloud\README.md") -Destination (Join-Path $releaseRoot "README.md") -Force
Copy-Item -Path (Join-Path $root "deploy\tencent-cloud\cloudbaserc.template.json") -Destination (Join-Path $releaseRoot "cloudbaserc.template.json") -Force

Compress-Archive -Path (Join-Path $siteDir "*") -DestinationPath $zipPath -Force

$files = Get-ChildItem -Path $siteDir -Recurse -File |
  ForEach-Object {
    $relativePath = $_.FullName.Substring($siteDir.Length + 1)
    "$relativePath`t$($_.Length) bytes"
  }

$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
@(
  "Tencent Cloud static package"
  "Generated: $timestamp"
  "Source: dist"
  "Upload folder for COS/CloudBase: release/tencent-cloud/site"
  "Zip package: release/tencent-cloud/battery-literature-knowledge-dashboard.tencent.zip"
  ""
  "Files:"
  $files
) | Set-Content -Path $manifestPath -Encoding UTF8

Write-Host ""
Write-Host "Tencent Cloud package ready:"
Write-Host "  Folder: $siteDir"
Write-Host "  Zip:    $zipPath"
Write-Host "  Notes:  $(Join-Path $releaseRoot "README.md")"
