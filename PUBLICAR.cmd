@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
if not exist ".github\workflows\windows.yml" goto fail
if not exist "package-lock.json" goto fail
where git >nul 2>nul || goto fail
where gh >nul 2>nul || goto fail
gh auth status --hostname github.com || goto fail
set "GH_HOST=github.com"
for /f "delims=" %%A in ('gh api user --jq .login') do set "WUSER=%%A"
for /f "delims=" %%A in ('gh api user --jq .id') do set "WID=%%A"
if not defined WUSER goto fail
if not defined WID goto fail
if exist .git goto existing
echo Conta: %WUSER%
echo Este comando publica os fontes e os workflows no repositorio PUBLICO %WUSER%/wicos-snes.
echo Confira antes os arquivos, as licencas e as permissoes. Nao envia pedido ao SignPath.
choice /C SN /N /M "Publicar agora? [S/N] "
if errorlevel 2 exit /b 1
if not errorlevel 1 exit /b 1
git init -b main || goto fail
git config --local user.name "%WUSER%" || goto fail
git config --local user.email "%WID%+%WUSER%@users.noreply.github.com" || goto fail
git add -- .github .gitignore .gitattributes assets docs tests tools PUBLICAR.cmd *.md *.txt LICENSE *.json *.js *.css *.html catalog.py catalog.json.gz scenes.json.gz || goto fail
git commit -m "Preparar WICOS SNES 0.4.9 para Windows" || goto fail
gh repo create "%WUSER%/wicos-snes" --source=. --remote=origin --public || goto fail
git -c credential.helper= -c "credential.helper=!gh auth git-credential" push -u origin main || goto fail
echo Confira https://github.com/%WUSER%/wicos-snes/actions e leia docs\PUBLICAR.md
exit /b 0
:existing
echo Ja existe um repositorio Git nesta pasta. Nenhuma alteracao enviada.
echo Confira git status e git remote -v antes de continuar manualmente.
exit /b 1
:fail
echo Publicacao incompleta. Confira a mensagem acima e docs\PUBLICAR.md.
exit /b 1
