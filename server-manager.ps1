# Real Estate Dashboard Server Manager
# Use this script to start, stop, and manage both frontend and backend servers

Write-Host "🏢 Real Estate Analytics Dashboard - Server Manager" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan

function Start-Servers {
    Write-Host "`n🔄 Starting servers..." -ForegroundColor Yellow
    
    # Kill any existing node processes
    Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
    Start-Sleep 2
    
    Write-Host "🚀 Starting backend server..." -ForegroundColor Green
    $backendJob = Start-Job -ScriptBlock { 
        Set-Location "C:\Users\OFENTSE\Documents\websites\AaaS\backend"
        node server-fixed.js 
    }
    
    Write-Host "🎨 Starting frontend server..." -ForegroundColor Green
    $frontendJob = Start-Job -ScriptBlock { 
        Set-Location "C:\Users\OFENTSE\Documents\websites\AaaS\frontend"
        npm start 
    }
    
    Write-Host "`n⏳ Waiting for servers to start..." -ForegroundColor Yellow
    Start-Sleep 8
    
    Write-Host "`n✅ Server Status:" -ForegroundColor Green
    try {
        $backendHealth = Invoke-RestMethod -Uri "http://localhost:4000/health" -Method GET -ErrorAction Stop
        Write-Host "  🟢 Backend: RUNNING (Port 4000) - $($backendHealth.status)" -ForegroundColor Green
    } catch {
        Write-Host "  🔴 Backend: ERROR - $($_.Exception.Message)" -ForegroundColor Red
    }
    
    try {
        $frontendTest = Invoke-WebRequest -Uri "http://localhost:3000" -Method GET -UseBasicParsing -ErrorAction Stop
        if ($frontendTest.StatusCode -eq 200) {
            Write-Host "  🟢 Frontend: RUNNING (Port 3000)" -ForegroundColor Green
        }
    } catch {
        Write-Host "  🔴 Frontend: ERROR - $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Write-Host "`n📊 Dashboard Access:" -ForegroundColor Cyan
    Write-Host "  🌐 Frontend URL: http://localhost:3000" -ForegroundColor White
    Write-Host "  🔐 Login: demo@aaas.com / demopass123" -ForegroundColor White
    Write-Host "  🔧 Backend API: http://localhost:4000" -ForegroundColor White
    
    Write-Host "`n💡 Tip: Keep this PowerShell window open to maintain servers" -ForegroundColor Yellow
}

function Stop-Servers {
    Write-Host "`n🛑 Stopping all servers..." -ForegroundColor Red
    Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
    Get-Job | Stop-Job
    Get-Job | Remove-Job
    Write-Host "✅ All servers stopped" -ForegroundColor Green
}

function Test-Servers {
    Write-Host "`n🔍 Testing server connections..." -ForegroundColor Yellow
    
    try {
        $backendHealth = Invoke-RestMethod -Uri "http://localhost:4000/health" -Method GET -ErrorAction Stop
        Write-Host "  ✅ Backend Health: $($backendHealth.status) (Database: $($backendHealth.database))" -ForegroundColor Green
    } catch {
        Write-Host "  ❌ Backend: Not responding" -ForegroundColor Red
    }
    
    try {
        $frontendTest = Invoke-WebRequest -Uri "http://localhost:3000" -Method GET -UseBasicParsing -ErrorAction Stop
        Write-Host "  ✅ Frontend: Responding (Status: $($frontendTest.StatusCode))" -ForegroundColor Green
    } catch {
        Write-Host "  ❌ Frontend: Not responding" -ForegroundColor Red
    }
    
    # Test login endpoint
    try {
        $loginTest = Invoke-RestMethod -Uri "http://localhost:4000/api/auth/login" -Method POST -Body '{"email":"demo@aaas.com","password":"demopass123"}' -ContentType "application/json" -ErrorAction Stop
        Write-Host "  ✅ Authentication: Working (Token generated)" -ForegroundColor Green
    } catch {
        Write-Host "  ❌ Authentication: Failed" -ForegroundColor Red
    }
}

# Main menu
do {
    Write-Host "`n🎛️  Server Management Options:" -ForegroundColor Cyan
    Write-Host "  [1] Start Servers" -ForegroundColor White
    Write-Host "  [2] Stop Servers" -ForegroundColor White  
    Write-Host "  [3] Test Server Status" -ForegroundColor White
    Write-Host "  [4] View Server Jobs" -ForegroundColor White
    Write-Host "  [5] Quick Restart" -ForegroundColor White
    Write-Host "  [Q] Quit" -ForegroundColor White
    
    $choice = Read-Host "`nSelect option"
    
    switch ($choice.ToUpper()) {
        "1" { Start-Servers }
        "2" { Stop-Servers }
        "3" { Test-Servers }
        "4" { 
            Write-Host "`n📋 Active Jobs:" -ForegroundColor Yellow
            Get-Job | Format-Table
        }
        "5" { 
            Stop-Servers
            Start-Sleep 2
            Start-Servers
        }
        "Q" { 
            Stop-Servers
            Write-Host "`n👋 Goodbye!" -ForegroundColor Green
            exit
        }
        default { Write-Host "❌ Invalid option" -ForegroundColor Red }
    }
} while ($true)