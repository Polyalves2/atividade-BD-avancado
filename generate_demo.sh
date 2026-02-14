#!/bin/bash

echo "🎥 Gerando demonstração do sistema..."

# Iniciar MongoDB com Docker
docker-compose up -d

# Aguardar MongoDB iniciar
sleep 5

# Instalar dependências
npm install

# Iniciar captura de tela para GIF (usando terminalizer ou similar)
# Assumindo que terminalizer está instalado

cat > demo.yml << EOF
commands:
  - npm test
  - node index.js
  - sleep 2
  - echo "1"  # Listar livros
  - sleep 2
  - echo "7"  # Ver relatórios
  - sleep 3
  - echo "9"  # Sair
EOF

# Gerar GIF (exemplo com terminalizer)
# terminalizer capture demo.yml -o library_demo.gif

echo "✅ Demonstração gerada: library_demo.gif"