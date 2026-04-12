Write-Host "🚀 Iniciando deploy..."

# 1. Build
Write-Host "📦 Generando build..."
npm run build

# 2. Subir archivos
Write-Host "📡 Subiendo archivos..."
scp -r dist/* root@192.168.91.21:/root/uath_front/app/

# 3. Reiniciar nginx
Write-Host "🔄 Reiniciando Nginx..."
ssh root@192.168.91.21 "systemctl restart nginx"

Write-Host "✅ Deploy completado!"
Write-Host "🌐 http://192.168.91.21"