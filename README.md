# Mythic Finder — somente GitHub

Esta versão não usa Cloudflare nem outro serviço externo. O próprio GitHub Actions consulta a API e salva a resposta em `data.json`. O site hospedado no GitHub Pages lê esse arquivo local.

## Instalação
1. Extraia todos os arquivos deste ZIP.
2. Envie **todo o conteúdo**, incluindo a pasta oculta `.github/workflows`, para a raiz do repositório GitHub.
3. No GitHub, abra **Settings → Actions → General**.
4. Em **Workflow permissions**, selecione **Read and write permissions** e salve.
5. Abra a aba **Actions** do repositório.
6. Selecione **Atualizar dados das frutas** e clique em **Run workflow** para fazer a primeira consulta.
7. Depois de uma execução bem-sucedida, o GitHub criará/atualizará `data.json`. O site exibirá os registros.
8. Deixe o GitHub Pages apontado para a branch `main` e a pasta `/ (root)`.

## Atualização automática
O workflow está configurado para executar a cada 5 minutos. O site relê `data.json` a cada 30 segundos, mas só verá dados novos depois que o workflow terminar.

## Limitações importantes
- O GitHub Actions consulta a API no servidor do GitHub, então o CORS do navegador deixa de ser um problema.
- Isso depende de a API estar acessível a partir dos servidores do GitHub.
- Agendamentos do GitHub podem atrasar; não é atualização em tempo real.
- O primeiro carregamento só terá dados depois da primeira execução bem-sucedida do workflow.
- O botão de entrar usa `placeId` e `jobId`; o Roblox ainda pode recusar a entrada se o servidor não existir mais ou estiver cheio.
- Se a estrutura real da API não tiver `timestamp`, `placeId`, `jobId` e `fruits[].name`, será necessário ajustar o filtro ao formato retornado.
