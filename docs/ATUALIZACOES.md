# Atualizações para Windows x64

A versão 0.4.2 é a primeira com verificação interna. Para que os usuários dessa versão recebam uma atualização, publique uma versão superior em coioti/wicos-snes no GitHub Releases. Use uma tag como v0.4.3 e o arquivo WICOS-SNES-Setup-0.4.3.exe. O release precisa ser estável, público e marcado como o mais recente. Confira o campo digest do instalador na API de releases. O aplicativo exige sha256 e tamanho exato. Em caso de falha, não abre o instalador. Mantenha também SHA256SUMS.txt para quem instala manualmente.

Antes de lançar, atualize a versão no package.json, package-lock.json, index.html, ui.js, update-ui.js, ferramentas de compilação, docs e fluxo Windows. Execute npm ci --ignore-scripts, npm test e npm run build com as dependências indicadas no projeto. Valide o instalador em Windows. O hash do GitHub não é uma assinatura digital.
