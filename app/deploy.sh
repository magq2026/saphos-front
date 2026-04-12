#!/bin/bash

echo "🚀 Iniciando deploy..."

# 1. Build
echo "📦 Generando build..."
npm run build

# 2. Subir al servidor
echo "📡 Subiendo archivos al servidor..."
scp -r dist/* root@192.168.91.21:/root/uath_front/app/

# 3. Reiniciar nginx
echo "🔄 Reiniciando Nginx..."
ssh root@192.168.91.21 "systemctl restart nginx"

echo "✅ Deploy completado!"
echo "🌐 http://192.168.91.21"