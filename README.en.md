<p align="center">
  <a href="https://wicos.online/en/"><img src=".github/readme/banner.png" alt="WICOS SNES" width="100%"></a>
</p>
<p align="center"><a href="README.md">Português (Brasil)</a> · <strong>English</strong></p>

<p align="center">
  <a href="https://github.com/coioti/wicos-snes"><img alt="Star the project on GitHub" src="https://img.shields.io/github/stars/coioti/wicos-snes?style=for-the-badge&amp;label=Star&amp;color=d4ff3b"></a><br>
  <a href="https://github.com/coioti/wicos-snes"><strong>★ Star the project on GitHub</strong></a> · <a href="https://github.com/coioti/wicos-snes/discussions/categories/ideas">Suggest a feature</a> · <a href="docs/PRESS.md">Press room</a> · <a href="https://github.com/coioti/wicos-snes/releases/download/v0.4.9/WICOS-SNES-Kit-049.zip">Download creator kit (ZIP)</a>
</p>

<p align="center"><strong>Super Nintendo emulator for Windows x64</strong><br>
Organize your collection, set up two controllers and pick up where you left off.</p>

<p align="center">
  <a href="https://github.com/coioti/wicos-snes/releases/download/v0.4.9/WICOS-SNES-Setup-0.4.9.exe"><img src=".github/readme/download-en.png" width="265" alt="Download for Windows"></a>
  <a href="https://wicos.online/en/"><img src=".github/readme/site-en.png" width="184" alt="Official website"></a>
</p>

<p align="center"><a href="https://wicos.online/en/"><strong>wicos.online</strong></a> &nbsp;·&nbsp; <a href="https://wicos.online/en/download">Downloads</a> &nbsp;·&nbsp; <a href="https://wicos.online/en/novidades">Release history</a> &nbsp;·&nbsp; <a href="https://wicos.online/en/status">Service status</a></p>

<p align="center"><a href="https://wicos.online/en/#trailer"><strong>▶ Watch trailer</strong></a> &nbsp;·&nbsp; <a href="https://github.com/coioti/wicos-snes/releases/tag/v0.4.9">v0.4.9 · Stable release</a> &nbsp;·&nbsp; Windows x64 &nbsp;·&nbsp; <a href="https://github.com/coioti/wicos-snes/releases/download/v0.4.9/SHA256SUMS.txt">SHA-256</a> &nbsp;·&nbsp; <a href="https://wicos.online/en/suporte">Support</a> &nbsp;·&nbsp; <a href="https://wicos.online/en/apoiar">♡ Support the project</a></p>

The public installer is **unsigned**. Windows SmartScreen may display a warning. See the verification steps below before installing.

## What's new in 0.4.9

Open **Site oficial** in the sidebar or Settings to launch [wicos.online](https://wicos.online/en/) in your default browser. Choose the trailer, downloads, release history, help, service status or donations. The app preserves custom room servers and retires the old default server.

[![Official website shortcuts in WICOS SNES 0.4.9](.github/readme/official.png)](https://wicos.online/en/)

### Play online

Install 0.4.9 on both PCs and open **Jogar online**. Choose **Pública** to list your game or **Privada** to require a password. To join without a code, select **Salas públicas → Entrar** and wait for the host to approve.

If the list is unavailable, try **Por convite**. Manual invitations work without a configured server. Only VPS administrators need the server download. Public and private rooms require server version 0.4.7.

[Room server (ZIP)](https://github.com/coioti/wicos-snes/releases/download/v0.4.7/WICOS-SNES-0.4.7-Servidor-aaPanel.zip) · [Download aaPanel guide (HTML, PT-BR)](https://github.com/coioti/wicos-snes/releases/download/v0.4.7/WICOS-SNES-0.4.7-Guia-aaPanel.html) · [Source code (ZIP)](https://github.com/coioti/wicos-snes/releases/download/v0.4.9/WICOS-SNES-0.4.9-Source.zip)

![Coioti’s library with Donkey Kong Country selected](.github/readme/library.webp)

*Games from Coioti’s collection. The interface is in Brazilian Portuguese. No ROMs are included.*

## From a folder to your first game

1. **Verify the download.** Open PowerShell in your Downloads folder and run the command below. Compare the result with `SHA256SUMS.txt` from the same 0.4.9 package. If they differ, discard the file. A matching hash checks integrity but does not verify the publisher.

   ```powershell
   Get-FileHash .\WICOS-SNES-Setup-0.4.9.exe -Algorithm SHA256
   ```

2. **Install the emulator.** Run the verified installer for your Windows account. Open **WICOS SNES** from the Start menu.
3. **Import your games.** Choose **Adicionar ROM** for an SFC, SMC or ZIP file, or **Adicionar pasta** for an entire folder. WICOS scans subfolders, skips identical copies and leaves your originals untouched. Only use games you have the right to play.
4. **Start playing.** Select a cover and click **Jogar** to start or **Continuar** to resume the automatic save.

## Explore the emulator

| Controls for two players | Display and library settings |
|:---:|:---:|
| ![Keyboard and gamepad mapping](.github/readme/controls.webp) | ![Online cover and description settings](.github/readme/settings.webp) |

- **Library.** Search by title, mark favorites and browse recent games. The local catalog works offline. To fetch covers and descriptions, open **Configurações → Dados online → Ativados**. Online lookups are off by default.
- **Controls.** Open **Controles**, choose **Jogador 1** or **Jogador 2**, click an action and press a key or gamepad button.
- **Saves.** Each game has three manual slots and an automatic save. Rewind to retry a tricky jump or fast-forward through a familiar scene.
- **Online play (experimental).** The host streams video and audio over WebRTC. Share invitation codes privately with trusted players. Some networks block direct connections.

## Keyboard shortcuts

`F2` opens chat in online matches.

| Save | Load | Pause | Rewind | Fast-forward | Full screen | Library |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| `F5` | `F8` | `Space` | `R` | `Tab` | `F11` | `Esc` |

## Backups and updates

In Configurações → Verificar atualizações, choose Estável (default) for stable releases or Beta to include pre-releases. Enable Verificar ao abrir o WICOS SNES for in-app alerts. Select Ver novidades to review changes before downloading.

Close the emulator and back up `%APPDATA%\WICOS SNES` before upgrading. Save states can depend on the bsnes version. Uninstalling through **Windows Settings → Apps → Installed apps** leaves your data in place.

## Build from source

WICOS SNES uses Electron and the bsnes core. On Ubuntu 24.04 or Debian 13 x64, including WSL, install Node.js 24 and npm, then run these commands from the repository root.

```bash
sudo apt-get update
sudo apt-get install -y make g++-mingw-w64-x86-64-posix binutils-mingw-w64-x86-64 nsis curl unzip python3
npm ci --ignore-scripts
npm test
npm run build
```

The build verifies the Electron and bsnes downloads, compiles the core and launcher, and writes the NSIS installer and SHA-256 checksum to `dist/`. Each run uses a fresh folder under `build/`. Toolchain versions can affect the resulting binaries.

## Support and contributions

[Frequently asked questions](https://wicos.online/en/suporte) · [Manual in Portuguese](LEIA-ME.txt) · [Report an issue](https://github.com/coioti/wicos-snes/issues/new) · [Contributing](CONTRIBUTING.md)

## Code signing policy

[Signing policy and maintainers](CODE_SIGNING.md) · [Security](SECURITY.md) · [Privacy](PRIVACY.md) · [Release guide](docs/PUBLICAR.md)

---

An independent project by Coioti, unaffiliated with Nintendo. [GPL-3.0-or-later](LICENSE) · [Third-party notices](THIRD_PARTY.md)
