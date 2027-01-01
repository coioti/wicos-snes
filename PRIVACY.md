# Privacidade do WICOS SNES

O aplicativo funciona com o catálogo local. As consultas de mídia e descrições começam desativadas. Em Configurações > Dados online, escolha Ativados ou Desativados. Desativar impede novas consultas automáticas. Transferências iniciadas podem terminar.

Com a opção ativa, o título público do jogo identificado no catálogo é usado em pedidos HTTPS a thumbnails.libretro.com, raw.githubusercontent.com e pt.wikipedia.org. O fornecedor recebe o título, o endereço IP e cabeçalhos de conexão. Abrir o artigo na Wikipédia é uma ação separada no navegador. O aplicativo não envia arquivos de ROM, caminhos locais, hashes ou saves a esses serviços.

O modo online é opcional e separado. O modo manual ou a negociação após aceitar o jogador 2 usa STUN do Google (stun.l.google.com) para estabelecer uma conexão WebRTC. O serviço e o participante podem conhecer seu IP. A sessão transmite imagem e áudio do jogo ao convidado e comandos ao anfitrião. Compartilhe códigos apenas em particular. Feche a sessão para parar.

Não há conta WICOS nem telemetria própria. A biblioteca, cópias das ROMs, capas, configurações e saves ficam em %APPDATA%\WICOS SNES. A desinstalação preserva essa pasta. Para excluir os dados, feche o programa, faça backup dos saves desejados e remova apenas essa pasta.

A instalação por usuário cria uma entrada no menu Iniciar, arquivos em %LOCALAPPDATA%\Programs\WICOS SNES e um registro de desinstalação. Para remover, use Configurações do Windows > Aplicativos > Aplicativos instalados.

Políticas dos fornecedores
- https://www.libretro.com/index.php/privacy-policy/
- https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement
- https://foundation.wikimedia.org/wiki/Policy:Privacy_policy
- https://policies.google.com/privacy

Atualizações (opcionais)
Em Configurações > Verificar atualizações, o app consulta api.github.com. A opção de verificar ao abrir começa desligada e independe de Dados online. O GitHub recebe o IP e a versão do app. Ao escolher baixar, o instalador vem do GitHub e de seus servidores de arquivos. A consulta não envia informações da biblioteca. A instalação requer confirmação. O instalador aberto fica na pasta temporária do Windows.

Salas opcionais
O teste, a criação e a entrada em salas enviam solicitações ao servidor escolhido. Ele recebe IPs, códigos e identificadores temporários. Após a aprovação, recebe descrições WebRTC com endereços de rede. Use um servidor de confiança. O serviço fornecido mantém salas em memória por até cinco minutos, com limpeza periódica, e limites temporários por IP. O proxy pode registrar IPs e horários. A partida e a ROM não passam pelo servidor de salas. O endereço escolhido fica nas configurações locais. Os convites manuais independem desse serviço.

## Multiplayer na 0.4.7

Ao abrir Jogar online, o aplicativo consulta a disponibilidade do servidor escolhido, por padrão https://salas.wicos.online. O teste se repete a cada 30 segundos nessa tela. Durante uma partida por sala, o anfitrião prepara uma sala temporária privada e a renova para permitir a reconexão. As chaves de acesso ficam em memória. O chat, o ping e a revanche passam diretamente entre os jogadores. As últimas 60 mensagens ficam em memória durante a sessão. O aplicativo não grava o histórico em disco. O Windows registra o protocolo wicos-snes para preencher o código do convite. O jogador confirma a entrada. O link contém apenas o código e deve ser compartilhado em particular.

Salas públicas e privadas
Somente ao criar uma sala pública o título exibido, o código e um identificador ficam disponíveis no diretório. Confira se o nome do arquivo contém dados pessoais antes de publicar. A lista é atualizada a cada oito segundos enquanto aberta. Aceitar alguém transmite o jogo e pode revelar seu IP. A senha de uma sala privada é enviada ao servidor escolhido por HTTPS. Use uma senha exclusiva. O servidor fornecido mantém em memória um verificador scrypt com salt aleatório. A senha não entra no convite nem é gravada no disco pelo aplicativo.

Chat na 0.4.9
A filtragem é local e não envia o conteúdo do chat a serviços de moderação.
Para reduzir spam, o app mantém por alguns segundos dados das mensagens
recentes na memória da sessão. Silenciar jogador não altera o áudio do jogo.

Transição do servidor oficial
O servidor padrão é https://salas.wicos.online. O aplicativo reconhece o endereço oficial da versão antiga e o substitui localmente, sem enviar consultas a ele. Servidores personalizados são preservados.

Site oficial
Os atalhos abrem páginas fixas de https://wicos.online no navegador padrão apenas por iniciativa do usuário. Não são enviados códigos de sala, dados de jogos ou endereços de carteiras no link. O navegador faz a conexão com o site, que pode receber o endereço IP e informações normais da requisição. A consulta de versões e a verificação do instalador continuam no GitHub Releases.
