@echo off
title Odecam Visual Studio Server
color 0A
echo ==========================================
echo      INICIANDO ODECAM VISUAL STUDIO
echo ==========================================
echo.
echo 1. Navegando para a pasta do projeto...
cd /d "c:\Users\mecus\Downloads\odecam-visual-studio"

echo 2. Abrindo o Google Chrome...
start http://localhost:3000

echo 3. Iniciando o servidor (aguarde carregar)...
echo.
echo IMPORTANTE: Nao feche esta janela preta enquanto usar o site.
echo Para sair, apenas feche esta janela.
echo.
npm run dev
pause
