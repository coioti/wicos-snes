# Publicar o WICOS SNES pelo Windows

## 1. Conferir e publicar

Extraia o ZIP do repositório. A raiz correta contém package.json, .github e LICENSE. Confira se você tem autorização para publicar o código e a arte sob as licenças indicadas. Revise CODE_SIGNING.md e o nome Coioti. Nunca inclua ROMs ou credenciais.

Instale o [Git](https://git-scm.com/download/win) e o [GitHub CLI](https://cli.github.com/). Ative a autenticação em dois fatores no GitHub. Abra o terminal na raiz do projeto e execute os comandos abaixo. O segundo cria um repositório **público** em sua conta pessoal e envia o primeiro commit. Não é preciso criar o repositório pelo site.

```powershell
gh auth login --web --git-protocol https --scopes workflow
.\PUBLICAR.cmd
```

Se o nome já estiver ocupado, o script não substitui o repositório existente. Para publicação manual, inicie Git na pasta extraída, faça o primeiro commit, crie um repositório vazio sob seu controle e envie main. Não envie o ZIP como único arquivo. Verifique se .github/workflows/windows.yml aparece no site.

## 2. Validar e lançar

1. Em Actions > Windows, abra a execução de main e verifique testes e compilação. Nunca use artefatos de pull requests para uma publicação.
2. Baixe WICOS-unsigned e WICOS-checksums e extraia ambos. Compare o resultado de Get-FileHash .\WICOS-SNES-Setup-0.4.4.exe -Algorithm SHA256 com SHA256SUMS.txt.
3. Use uma máquina Windows de testes. Confira instalação sem privilégios elevados, ícone, menu Iniciar, abertura e encerramento, áudio e controles, importação de ROM própria, saves, modo offline, opção de mídia online, remoção e preservação dos dados. Não ignore alertas de segurança. Se houver falha, corrija antes de publicar.
4. Proteja main e as tags v* em Settings > Rules > Rulesets. Restrinja criação, alteração e remoção de tags aos responsáveis. Habilite Private vulnerability reporting. Confira MFA e responsáveis.
5. Para o commit validado, execute git tag v0.4.4 e git push origin v0.4.4. Aguarde a execução dessa tag. Baixe, confira e teste os artefatos **da tag**. Em Releases > Draft a new release, selecione v0.4.4, marque pré-lançamento e anexe o EXE e o SHA256SUMS.txt da mesma execução. Use docs/RELEASE.md e substitua os links relativos por URLs completas do repositório. Confira os links antes de publicar. Não anuncie assinatura ou patrocínio.

## 3. Solicitar avaliação

A [Fundação](https://signpath.org/terms) exige projeto aberto, ativo, já distribuído no formato candidato e reputação verificável. Uma primeira publicação não garante aceitação. Reúna histórico de uso legítimo, feedback, versões e manutenção. Confira todos os componentes e as condições atuais. Revise docs/APPLICATION.md e envie os dados reais em [Apply](https://signpath.org/apply). Não mande senhas ou tokens. O certificado é da Fundação.

## 4. Somente após aceitação

- Ative MFA também no SignPath. Configure o conector de GitHub Actions conforme [documentação](https://docs.signpath.io/trusted-build-systems/github). Confira a origem, o repositório, o workflow e os runners hospedados no GitHub. Exija aprovação humana para cada pedido na política do SignPath. Registre nomes ou grupos reais dos responsáveis na página da política.
- Valide docs/signpath.xml no portal com a equipe da Fundação. O artefato GitHub é ZIP com um único instalador. Não habilite assinatura recursiva. O arquivo XML é um modelo, sem validação no serviço.
- Crie o ambiente signpath em Settings > Environments. Limite a tags protegidas e configure revisão. No ambiente, guarde SIGNPATH_API_TOKEN como secret de um solicitante com privilégios mínimos. Defina as variáveis SIGNPATH_ORGANIZATION_ID, SIGNPATH_PROJECT_SLUG, SIGNPATH_POLICY_SLUG e SIGNPATH_ARTIFACT_SLUG. Defina SIGNPATH_ENABLED como true nas variáveis do repositório somente após terminar a configuração.
- Em Actions > Windows > Run workflow, selecione a tag protegida v0.4.4 e marque a solicitação de assinatura. A tag deve conter exatamente a versão revisada e já autorizada. Se a aprovação só vier depois, prepare uma versão nova. Atualize package.json, lockfile, interface, docs, workflow, XML, launcher.rc, installer.nsi e stage.sh em conjunto.
- Compare origem, metadados, hash e revisão antes de aprovar no portal. Após o retorno, baixe WICOS-signed e confira Get-AuthenticodeSignature no Windows. Só publique o instalador validado com o novo SHA256SUMS.txt. Atualize o texto de atribuição apenas se verdadeiro. Não troque silenciosamente arquivos de releases antigas.
