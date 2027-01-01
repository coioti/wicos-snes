# Atualização de divulgação do wicos.online

Para o site Node 1.0.0 em /www/wwwroot/wicos.online administrado pelo aaPanel. No terminal como root, execute bash instalar.sh a partir da pasta extraída. O script compara o arquivo original, valida a nova versão e salva o backup fora da pasta pública. Não altera server.js, dados, webhook, env, certificados ou salas.

Reinicie apenas o projeto do site na porta 32145 pelo gerenciador Node do aaPanel. Abra https://wicos.online/imprensa e https://wicos.online/comunidade e confira os equivalentes em /en/imprensa e /en/comunidade. O contador consulta a API do GitHub em segundo plano a cada cinco minutos se houver visitas. Recarregue a página após a primeira consulta. Se a API ficar indisponível, o botão continua funcionando sem inventar números.

Para reverter, copie o views.js do diretório de backup indicado na execução para /www/wwwroot/wicos.online/views.js com cp -p e reinicie o mesmo projeto.
