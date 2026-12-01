$ErrorActionPreference = "Stop"
$repo = "SyedBilal1/workout-done"
$outPath = Join-Path $PSScriptRoot "..\WorkOut-Done-v1.0.0.apk"

Write-Host "Checking GitHub Releases on https://github.com/$repo/releases ..." -ForegroundColor Cyan

try {
    $release = Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases/latest" -Headers @{ "User-Agent" = "WorkOut-Done-Downloader" }
    $asset = $release.assets | Where-Object { $_.name -like "*.apk" } | Select-Object -First 1
    if ($asset) {
        Write-Host "Downloading $($asset.name) ($([Math]::Round($asset.size / 1MB, 1)) MB) ..." -ForegroundColor Green
        Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $outPath
        Write-Host "Saved APK to: $outPath" -ForegroundColor Green
        exit 0
    }
} catch {
    Write-Host "Release APK is still building in GitHub Actions: https://github.com/$repo/actions" -ForegroundColor Yellow
    exit 1
}
