# Atualizações para Windows x64

Da 0.4.2 à 0.4.4, o aplicativo consulta apenas a versão estável marcada como mais recente no GitHub. Na 0.4.5, Estável mantém esse comportamento. Beta também considera pré-lançamentos públicos e seleciona a maior versão compatível acima da instalada. Rascunhos são ignorados. Trocar o canal não reinstala versões antigas.

Publique em coioti/wicos-snes com tag numérica vX.Y.Z e instalador WICOS-SNES-Setup-X.Y.Z.exe. Para o canal Beta, marque o lançamento como pré-lançamento no GitHub e mantenha a tag numérica. Escreva as novidades no corpo do lançamento. Confira o digest SHA-256 e o tamanho do instalador na API. Forneça SHA256SUMS.txt para instalação manual.

Antes de lançar, atualize a versão no package.json, package-lock.json, index.html, ui.js, update-ui.js, ferramentas de compilação, docs e fluxo Windows. Execute npm ci --ignore-scripts, npm test e npm run build com as dependências indicadas no projeto. Valide o instalador em Windows. O hash do GitHub não é uma assinatura digital.
