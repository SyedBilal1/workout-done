$ErrorActionPreference = "Stop"
$repo = "SyedBilal1/workout-done"
$outPath = Join-Path $PSScriptRoot "..\WorkOut-Done-v1.0.0.apk"
$headers = @{ "User-Agent" = "WorkOut-Done-Downloader"; "Accept" = "application/vnd.github+json" }

Write-Host "Checking GitHub Actions APK build status on https://github.com/$repo/actions ..." -ForegroundColor Cyan

for ($attempt = 1; $attempt -le 40; $attempt++) {
    $runsResp = Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/actions/runs?per_page=1" -Headers $headers
    $latestRun = $runsResp.workflow_runs | Select-Object -First 1
    if ($latestRun -and $latestRun.status -ne "completed") {
        Write-Host "[$attempt/40] APK build #$($latestRun.id) is $($latestRun.status)... waiting 20s" -ForegroundColor Yellow
        Start-Sleep -Seconds 20
        continue
    }
    break
}

Write-Host "Fetching latest release APK from https://github.com/$repo/releases/latest ..." -ForegroundColor Cyan

$release = Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases/latest" -Headers $headers
$asset = $release.assets | Where-Object { $_.name -like "*.apk" } | Select-Object -First 1
if (-not $asset) {
    Write-Host "No APK asset found in latest release $($release.tag_name)." -ForegroundColor Red
    exit 1
}

Write-Host "Release: $($release.name) ($($release.tag_name))" -ForegroundColor Cyan
Write-Host "Downloading $($asset.name) ($([Math]::Round($asset.size / 1MB, 1)) MB) ..." -ForegroundColor Green
Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $outPath
Write-Host "Successfully saved Android 13+ APK to: $outPath" -ForegroundColor Green
