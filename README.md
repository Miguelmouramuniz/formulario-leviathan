# Mythic Finder — Blox Fruits

Site estático para GitHub Pages que consulta os registros de frutas, filtra frutas míticas e ordena as descobertas da mais recente para a mais antiga.

## Arquivos
- `index.html` — estrutura do site
- `style.css` — visual responsivo
- `app.js` — consulta da API, filtro, ordenação e botão para entrar no servidor

## Publicar no GitHub Pages
1. Crie um repositório no GitHub.
2. Envie os três arquivos (`index.html`, `style.css` e `app.js`) para a raiz do repositório.
3. Abra **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione a branch `main` e a pasta `/ (root)`, depois salve.
6. Aguarde o GitHub gerar o endereço do site.

## API usada
`https://api.quantumonyx.cc/api/logs/fruit`

O código espera registros com `timestamp`, `placeId`, `jobId`, `players` e uma lista `fruits`, cujos itens tenham `name`.

## Observações
- A atualização automática acontece a cada 30 segundos.
- O botão usa `placeId` e `jobId` para abrir a página de entrada do Roblox para aquela instância.
- A API registra descobertas; isso não garante que a fruta ainda esteja no chão quando você entrar.
- Se o navegador bloquear a consulta por CORS, o site não conseguirá ler a API diretamente. Nesse caso será necessário adicionar um proxy/backend. Não é um erro do filtro do site.
- A lista de frutas míticas fica no início de `app.js`, na constante `MYTHICAL_FRUITS`.
