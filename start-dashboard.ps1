#!/usr/bin/env pwsh
# Quick Server Startup Script
Write-Host "🚀 Starting Real Estate Dashboard..." -ForegroundColor Cyan

# Kill any existing processes
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
Start-Sleep 2

# Start backend
Write-Host "📡 Starting backend server..." -ForegroundColor Green
$backend = Start-Job -ScriptBlock { 
    Set-Location "C:\Users\OFENTSE\Documents\websites\AaaS\backend"
    node server-fixed.js 
}

# Start frontend  
Write-Host "🎨 Starting frontend server..." -ForegroundColor Green
$frontend = Start-Job -ScriptBlock { 
    Set-Location "C:\Users\OFENTSE\Documents\websites\AaaS\frontend"
    npm start 
}

# Wait and test
Start-Sleep 8
Write-Host "`n✅ Dashboard ready at: http://localhost:3000" -ForegroundColor Green
Write-Host "🔐 Login: demo@aaas.com / demopass123" -ForegroundColor Yellow
Write-Host "`n💡 Use server-manager.ps1 for full management options" -ForegroundColor Cyan