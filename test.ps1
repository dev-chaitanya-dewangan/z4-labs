# Z4-LAB Root Test Script (PowerShell)
# Usage: .\test.ps1
# Tests both frontend (build check) and backend (pytest-style HTTP tests)

param(
    [switch]$BackendOnly,
    [switch]$FrontendOnly
)

$ErrorActionPreference = "Stop"
$pass = 0
$fail = 0

function Pass($msg) { Write-Host "  [PASS] $msg" -ForegroundColor Green; $global:pass++ }
function Fail($msg) { Write-Host "  [FAIL] $msg" -ForegroundColor Red; $global:fail++ }
function Section($msg) { Write-Host "`n=== $msg ===" -ForegroundColor Cyan }

# ── Start backend in background ──────────────────────────────────────
$backendJob = $null
if (-not $FrontendOnly) {
    Section "Starting backend (demo mode)"
    $backendJob = Start-Job -ScriptBlock {
        Set-Location $using:PSScriptRoot\backend
        & .\.venv\Scripts\python.exe main.py
    }
    Start-Sleep 3
}

# ── Backend tests ────────────────────────────────────────────────────
if (-not $FrontendOnly) {
    Section "Backend API Tests"
    $base = "http://localhost:8000"

    # 1. Health
    try {
        $r = Invoke-RestMethod "$base/health"
        if ($r.status -eq "ok") { Pass "GET /health → 200 ok" }
        else { Fail "GET /health → unexpected response" }
    } catch { Fail "GET /health → $($_.Exception.Message)" }

    # 2. Root
    try {
        $r = Invoke-RestMethod "$base/"
        if ($r.service -eq "Z4-LAB API") { Pass "GET / → service name correct" }
        else { Fail "GET / → wrong service name" }
    } catch { Fail "GET / → $($_.Exception.Message)" }

    # 3. Waitlist
    $body = @{ email = "test_$(Get-Random)@z4lab.test"; name = "Test User" } | ConvertTo-Json
    try {
        $r = Invoke-RestMethod -Method POST -Uri "$base/v1/waitlist" -Body $body -ContentType "application/json"
        if ($r.position -ge 1) { Pass "POST /v1/waitlist → position=$($r.position)" }
        else { Fail "POST /v1/waitlist → unexpected response" }
    } catch { Fail "POST /v1/waitlist → $($_.Exception.Message)" }

    # 4. Duplicate waitlist
    try {
        Invoke-RestMethod -Method POST -Uri "$base/v1/waitlist" -Body $body -ContentType "application/json"
        Fail "POST /v1/waitlist duplicate → should have 409'd"
    } catch {
        if ($_.Exception.Response.StatusCode -eq 409) { Pass "POST /v1/waitlist duplicate → 409 correct" }
        else { Fail "POST /v1/waitlist duplicate → wrong error: $($_.Exception.Message)" }
    }

    # 5. Register
    $email = "user_$(Get-Random)@z4lab.test"
    $regBody = @{ email = $email; password = "testpass123"; name = "Demo User" } | ConvertTo-Json
    $token = $null
    try {
        $r = Invoke-RestMethod -Method POST -Uri "$base/v1/auth/register" -Body $regBody -ContentType "application/json"
        $token = $r.token
        if ($r.credits -eq 50) { Pass "POST /v1/auth/register → 50 credits" }
        else { Fail "POST /v1/auth/register → wrong credits" }
    } catch { Fail "POST /v1/auth/register → $($_.Exception.Message)" }

    # 6. Login
    $loginBody = @{ email = $email; password = "testpass123" } | ConvertTo-Json
    try {
        $r = Invoke-RestMethod -Method POST -Uri "$base/v1/auth/login" -Body $loginBody -ContentType "application/json"
        if ($r.token) { Pass "POST /v1/auth/login → token received" }
        else { Fail "POST /v1/auth/login → no token" }
    } catch { Fail "POST /v1/auth/login → $($_.Exception.Message)" }

    # 7. Me
    if ($token) {
        try {
            $headers = @{ Authorization = "Bearer $token" }
            $r = Invoke-RestMethod -Uri "$base/v1/auth/me" -Headers $headers
            if ($r.email -eq $email) { Pass "GET /v1/auth/me → correct user" }
            else { Fail "GET /v1/auth/me → wrong user" }
        } catch { Fail "GET /v1/auth/me → $($_.Exception.Message)" }
    }

    # 8. Credits
    if ($token) {
        try {
            $headers = @{ Authorization = "Bearer $token" }
            $r = Invoke-RestMethod -Uri "$base/v1/credits" -Headers $headers
            if ($r.balance -eq 50) { Pass "GET /v1/credits → balance=50" }
            else { Fail "GET /v1/credits → wrong balance" }
        } catch { Fail "GET /v1/credits → $($_.Exception.Message)" }
    }
}

# ── Frontend tests ────────────────────────────────────────────────────
if (-not $BackendOnly) {
    Section "Frontend Build Check"
    try {
        Push-Location frontend
        $result = npm run build 2>&1
        if ($LASTEXITCODE -eq 0) { Pass "npm run build → success" }
        else { Fail "npm run build → exit code $LASTEXITCODE`n$result" }
        Pop-Location
    } catch {
        Pop-Location
        Fail "Frontend build → $($_.Exception.Message)"
    }
}

# ── Stop backend ──────────────────────────────────────────────────────
if ($backendJob) {
    Stop-Job $backendJob -ErrorAction SilentlyContinue
    Remove-Job $backendJob -ErrorAction SilentlyContinue
}

# ── Summary ───────────────────────────────────────────────────────────
Section "Test Summary"
Write-Host "  Passed: $pass" -ForegroundColor Green
Write-Host "  Failed: $fail" -ForegroundColor $(if ($fail -gt 0) { "Red" } else { "Green" })
if ($fail -gt 0) { exit 1 } else { exit 0 }
