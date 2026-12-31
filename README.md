# WICOS SNES

Emulador e biblioteca de jogos para Windows x64 com interface em português, Electron e núcleo bsnes. Projeto independente de Coioti. Nenhuma ROM comercial é distribuída.

**0.4.1 em validação.** O projeto ainda não tem aprovação da SignPath Foundation. Os instaladores de teste são distribuídos sem assinatura do WICOS.

## Recursos

Importe arquivos SFC, SMC e ZIP ou uma pasta com subpastas. A biblioteca identifica jogos, elimina cópias idênticas, mantém favoritos e oferece três slots manuais, estado automático, retrocesso, filtros e controles remapeáveis. O multiplayer WebRTC é experimental. Consulte o [manual](LEIA-ME.txt).

## Instalar e remover

Quando houver uma versão publicada, escolha Releases neste repositório e confira SHA256SUMS.txt. A instalação por usuário cria um atalho no menu Iniciar. Para remover, use Aplicativos instalados no Windows. Os dados em `%APPDATA%\WICOS SNES` são preservados. Faça backup antes de trocar de versão. Em Configurações > Dados online você pode permitir a busca automática de capas e descrições. Leia a [política de privacidade](PRIVACY.md).

## Compilar

Use Ubuntu 24.04 ou Debian 13 x64, inclusive pelo WSL, com Node.js 24 e npm. Execute na raiz do repositório.

```bash
sudo apt-get update
sudo apt-get install -y make g++-mingw-w64-x86-64-posix binutils-mingw-w64-x86-64 nsis curl unzip python3
npm ci --ignore-scripts
npm test
npm run build
```

O instalador e seu SHA-256 ficam em `dist/`. O processo verifica os downloads de Electron e bsnes, compila a DLL e o iniciador e cria o instalador NSIS. Cada execução usa uma pasta nova em build. Não há garantia de binários idênticos entre versões das ferramentas.

## Code signing policy

[Política de assinatura e responsáveis](CODE_SIGNING.md) · [Segurança](SECURITY.md) · [Contribuições](CONTRIBUTING.md) · [Licenças](THIRD_PARTY.md)

[Como publicar no GitHub e solicitar avaliação](docs/PUBLICAR.md). Código sob [GPL-3.0-or-later](LICENSE).
