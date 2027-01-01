<p align="center">
  <a href="https://wicos.online/"><img src=".github/readme/banner.png" alt="WICOS SNES" width="100%"></a>
</p>
<p align="center"><strong>Português (Brasil)</strong> · <a href="README.en.md">English</a></p>

<p align="center">
  <a href="https://github.com/coioti/wicos-snes"><img alt="Dê uma estrela no GitHub" src="https://img.shields.io/github/stars/coioti/wicos-snes?style=for-the-badge&amp;label=Star&amp;color=d4ff3b"></a><br>
  <a href="https://github.com/coioti/wicos-snes"><strong>★ Dê uma estrela no GitHub</strong></a> · <a href="https://github.com/coioti/wicos-snes/discussions/categories/ideas">Sugerir uma ideia</a> · <a href="docs/PRESS.md">Sala de imprensa</a> · <a href="https://github.com/coioti/wicos-snes/releases/download/v0.4.9/WICOS-SNES-Kit-049.zip">Baixar kit de divulgação (ZIP)</a>
</p>

<p align="center"><strong>Emulador de Super Nintendo para Windows x64</strong><br>
Organize sua coleção, configure dois controles e retome a partida de onde parou.</p>

<p align="center">
  <a href="https://github.com/coioti/wicos-snes/releases/download/v0.4.9/WICOS-SNES-Setup-0.4.9.exe"><img src=".github/readme/download-pt.png" width="265" alt="Baixar para Windows"></a>
  <a href="https://wicos.online/"><img src=".github/readme/site-pt.png" width="184" alt="Site oficial"></a>
</p>

<p align="center"><a href="https://wicos.online/"><strong>wicos.online</strong></a> &nbsp;·&nbsp; <a href="https://wicos.online/download">Downloads</a> &nbsp;·&nbsp; <a href="https://wicos.online/novidades">Histórico de versões</a> &nbsp;·&nbsp; <a href="https://wicos.online/status">Status dos serviços</a></p>

<p align="center"><a href="https://wicos.online/#trailer"><strong>▶ Assistir ao trailer</strong></a> &nbsp;·&nbsp; <a href="https://github.com/coioti/wicos-snes/releases/tag/v0.4.9">v0.4.9 · Versão estável</a> &nbsp;·&nbsp; Windows x64 &nbsp;·&nbsp; <a href="https://github.com/coioti/wicos-snes/releases/download/v0.4.9/SHA256SUMS.txt">SHA-256</a> &nbsp;·&nbsp; <a href="https://wicos.online/suporte">Suporte</a> &nbsp;·&nbsp; <a href="https://wicos.online/apoiar">♡ Apoiar o projeto</a></p>

O instalador público ainda **não tem assinatura digital**. O Windows pode exibir um alerta do SmartScreen. Veja abaixo como conferir o arquivo antes de instalar.

## Novidades da versão 0.4.9

Abra **Site oficial** na barra lateral ou em Configurações para acessar [wicos.online](https://wicos.online/) pelo navegador padrão. Escolha o trailer, downloads, histórico de versões, suporte, status ou doações. O aplicativo mantém servidores personalizados e deixa de consultar o domínio antigo das salas.

[![Painel Site oficial do WICOS SNES 0.4.9](.github/readme/official.png)](https://wicos.online/)

### Como jogar online

Instale a 0.4.9 nos dois PCs e abra **Jogar online**. Escolha **Pública** para exibir o jogo na lista ou **Privada** para exigir senha. Para entrar sem código, selecione **Salas públicas → Entrar** e aguarde a aprovação do anfitrião.

Se a lista estiver indisponível, escolha **Por convite**. O convite manual funciona mesmo sem servidor configurado. Só quem administra a VPS precisa baixar o servidor. As salas públicas e privadas exigem a versão 0.4.7 do servidor.

[Servidor de salas (ZIP)](https://github.com/coioti/wicos-snes/releases/download/v0.4.7/WICOS-SNES-0.4.7-Servidor-aaPanel.zip) · [Baixar guia aaPanel (HTML)](https://github.com/coioti/wicos-snes/releases/download/v0.4.7/WICOS-SNES-0.4.7-Guia-aaPanel.html) · [Código-fonte (ZIP)](https://github.com/coioti/wicos-snes/releases/download/v0.4.9/WICOS-SNES-0.4.9-Source.zip)

![Biblioteca de Coioti com Donkey Kong Country selecionado](.github/readme/library.webp)

*Jogos da coleção de Coioti. O emulador não inclui ROMs.*

## Da pasta à primeira partida

1. **Confira o download.** Abra o PowerShell na pasta de downloads e execute o comando abaixo. Compare o resultado com o `SHA256SUMS.txt` do mesmo pacote 0.4.9. Se houver diferença, descarte o arquivo. O hash verifica a integridade do arquivo, mas não confirma a identidade do editor.

   ```powershell
   Get-FileHash .\WICOS-SNES-Setup-0.4.9.exe -Algorithm SHA256
   ```

2. **Instale o emulador.** Execute o instalador verificado na sua conta do Windows. Abra o **WICOS SNES** pelo menu Iniciar.
3. **Importe os jogos.** Escolha **Adicionar ROM** para abrir um arquivo SFC, SMC ou ZIP ou use **Adicionar pasta** para importar uma coleção. O WICOS percorre as subpastas, ignora cópias idênticas e preserva os originais. Use apenas jogos que você tenha direito de usar.
4. **Comece a jogar.** Selecione uma capa e clique em **Jogar** para começar ou em **Continuar** para retomar o salvamento automático.

## Conheça o emulador

| Controles para dois jogadores | Configurações de imagem e biblioteca |
|:---:|:---:|
| ![Mapeamento do teclado e do controle](.github/readme/controls.webp) | ![Configuração de capas e descrições online](.github/readme/settings.webp) |

- **Biblioteca.** Pesquise por título, marque favoritos e veja os jogos recentes. O catálogo local funciona offline. Para buscar capas e descrições, abra **Configurações → Dados online → Ativados**. A opção vem desativada.
- **Controles.** Abra **Controles**, escolha **Jogador 1** ou **Jogador 2**, clique no comando e pressione uma tecla ou um botão do controle.
- **Salvamentos.** Cada jogo tem três espaços manuais e um salvamento automático. Rebobine para tentar um salto de novo ou acelere uma cena conhecida.
- **Modo online experimental.** O anfitrião transmite vídeo e som por WebRTC. Compartilhe os códigos de convite em particular com pessoas de confiança. Algumas redes impedem conexões diretas.

## Atalhos do teclado

`F2` abre o chat nas partidas online.

| Salvar | Carregar | Pausar | Rebobinar | Acelerar | Tela cheia | Biblioteca |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| `F5` | `F8` | `Espaço` | `R` | `Tab` | `F11` | `Esc` |

## Backup e atualizações

Em Configurações → Verificar atualizações, escolha Estável (padrão) ou Beta para incluir pré-lançamentos. Ative Verificar ao abrir o WICOS SNES para receber avisos no aplicativo. Clique em Ver novidades para ler as mudanças antes de baixar.

Feche o emulador e faça uma cópia da pasta `%APPDATA%\WICOS SNES` antes de atualizar. Os estados salvos podem depender da versão do bsnes. A desinstalação em **Configurações do Windows → Aplicativos → Aplicativos instalados** preserva os dados.

## Compilar a partir do código-fonte

O WICOS SNES usa Electron e o núcleo bsnes. No Ubuntu 24.04 ou Debian 13 x64, inclusive pelo WSL, instale Node.js 24 e npm. Na raiz do repositório, execute os comandos abaixo.

```bash
sudo apt-get update
sudo apt-get install -y make g++-mingw-w64-x86-64-posix binutils-mingw-w64-x86-64 nsis curl unzip python3
npm ci --ignore-scripts
npm test
npm run build
```

A compilação verifica os downloads do Electron e do bsnes, compila o núcleo e o iniciador e gera o instalador NSIS e o SHA-256 em `dist/`. Cada execução usa uma pasta nova em `build/`. Versões diferentes das ferramentas podem gerar binários diferentes.

## Suporte e contribuições

[Perguntas frequentes](https://wicos.online/suporte) · [Manual](LEIA-ME.txt) · [Relatar um problema](https://github.com/coioti/wicos-snes/issues/new) · [Como contribuir](CONTRIBUTING.md)

## Code signing policy

[Política de assinatura e responsáveis](CODE_SIGNING.md) · [Segurança](SECURITY.md) · [Privacidade](PRIVACY.md) · [Guia de publicação](docs/PUBLICAR.md)

---

Projeto independente de Coioti, sem vínculo com a Nintendo. [GPL-3.0-or-later](LICENSE) · [Créditos e licenças de terceiros](THIRD_PARTY.md)
