#Requires -Version 5.1
<#
.SYNOPSIS
  Pre-commit verification + Safe Push Automation
.DESCRIPTION
  Ejecuta lint, build, valida cambios, genera commit convencional y hace push seguro.
  Compatible con Vue/FastAPI y repos con firewall restringido.
#>

param(
    [string]$Message,
    [switch]$NoLint,
    [switch]$NoBuild
)

function Write-Info  { param($msg) Write-Host "  ▶ $msg" -ForegroundColor Cyan }
function Write-Ok    { param($msg) Write-Host "  ✅ $msg" -ForegroundColor Green }
function Write-Warn  { param($msg) Write-Host "  ⚠️ $msg" -ForegroundColor Yellow }
function Write-Err   { param($msg) Write-Host "  ❌ $msg" -ForegroundColor Red }

Write-Info "Verificando entorno Git..."
$gitDir = git rev-parse --git-dir 2>$null
if (!$gitDir) {
    Write-Err "No estás en un repositorio Git válido."
    exit 1
}

$changes = git status --porcelain
if (!$changes) {
    Write-Warn "No hay cambios para commitear. Saliendo."
    exit 0
}

if (!$NoLint -and (Test-Path "package.json")) {
    Write-Info "Ejecutando linter..."
    npm run lint
    if ($LASTEXITCODE -ne 0) { Write-Err "Lint falló. Corrige errores antes de continuar."; exit 1 }
    Write-Ok "Lint superado"
}

if (!$NoBuild -and (Test-Path "package.json")) {
    Write-Info "Compilando build de producción..."
    npm run build
    if ($LASTEXITCODE -ne 0) { Write-Err "Build falló. No se permite commitear código roto."; exit 1 }
    Write-Ok "Build superado"
}

$finalMsg = $Message
if (!$finalMsg) {
    Write-Host "`n Generador de Commit (Conventional Commits)" -ForegroundColor Magenta
    $types = @("feat","fix","docs","style","refactor","perf","test","build","ci","chore","revert")
    Write-Host "Tipos válidos: $($types -join ', ')" -ForegroundColor Gray
    
    $t = (Read-Host "Tipo (ej: feat, fix, refactor)").Trim().ToLower()
    if ($types -notcontains $t) { Write-Err "Tipo no válido."; exit 1 }
    
    $s = (Read-Host "Ambito (opcional, ej: auth, router, ui)").Trim()
    $d = (Read-Host "Descripción corta (max 72 caracteres)").Trim()
    if ($d.Length -gt 72) {
        $d = $d.Substring(0, 72)
        Write-Warn "Descripción truncada a 72 chars."
    }
    
    # ✅ Formateo seguro para PowerShell
    if ($s) {
        $finalMsg = "{0}({1}): {2}" -f $t, $s, $d
    } else {
        $finalMsg = "{0}: {1}" -f $t, $d
    }
}

Write-Info "Agregando archivos a staging..."
git add .
Write-Info "Creando commit..."
git commit -m $finalMsg
if ($LASTEXITCODE -ne 0) { Write-Err "Commit fallido. Verifica hooks o configuración."; exit 1 }
Write-Ok "Commit creado: $finalMsg"

$branch = git branch --show-current
Write-Info "Pushing to origin/$branch..."

# ✅ Escape correcto para PowerShell: '@{u}' evita que lo tome como hashtable
$hasUpstream = git rev-parse --abbrev-ref '@{u}' 2>$null
if ($LASTEXITCODE -ne 0) {
    git push -u origin $branch
} else {
    git push
}

if ($LASTEXITCODE -ne 0) { Write-Err "Push fallido. Verifica conexión/credenciales."; exit 1 }
Write-Ok "Push exitoso a origin/$branch 🚀"
Write-Host "`n✅ ¡Listo! Tu avance está en GitHub." -ForegroundColor Green