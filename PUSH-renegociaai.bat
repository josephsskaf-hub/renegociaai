@echo off
cd /d C:\Users\win\Downloads\renegociaai
echo === Limpando git corrompido ===
if exist .git rmdir /s /q .git
echo === Inicializando git ===
git init
git branch -M main
echo === Configurando identidade ===
git config user.email "josephsskaf@gmail.com"
git config user.name "Joseph Skaf"
echo === Configurando remote ===
git remote remove origin 2>nul
git remote add origin https://github.com/josephsskaf-hub/renegociaai.git
echo === Adicionando arquivos ===
git add -A
echo === Commit ===
git commit -m "feat: RenegociaAI CFO — MVP completo (Fases 1-8, deploy-ready)"
echo === Push ===
git push -u origin main
echo.
echo === DONE ===
pause
