$ErrorActionPreference = 'Stop'
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Push-Location $ProjectRoot
try {
    # The API helpers append route paths to this versioned base exactly once.
    $env:NEXT_PUBLIC_API_URL = 'http://127.0.0.1:8000/api/v1'
    Write-Host 'Starting ALPA GALAXY website/admin at http://localhost:3000' -ForegroundColor Green
    Write-Host 'API base: http://127.0.0.1:8000/api/v1' -ForegroundColor DarkGray
    npm run dev -- --hostname 127.0.0.1 --port 3000
}
finally {
    Pop-Location
    $env:NEXT_PUBLIC_API_URL = $null
}
