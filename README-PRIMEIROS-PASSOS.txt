ESTÚDIO IA — VERSÃO 1.0
========================

O QUE JÁ ESTÁ IMPLEMENTADO
- Interface responsiva em português, preparada para celular.
- Campo de tema, formato de destino e duração.
- Criação e histórico de projetos no armazenamento local do navegador.
- Estrutura de visualização de roteiro e cenas.
- Endpoint de backend para geração real de roteiro via Cloudflare Workers AI.
- PWA com manifesto e cache básico para abrir como aplicativo.

IMPORTANTE — ESTADO REAL
A interface e o salvamento local funcionam ao abrir o site.
A geração por IA NÃO estará ativa até publicar o projeto na Cloudflare Pages e
configurar a integração Workers AI. O aplicativo informa essa situação; não
finge que gerou um roteiro. Narração, banco remoto, imagens, FFmpeg e renderização
ainda não foram implementados nesta primeira entrega.

PLATAFORMA ESCOLHIDA
Cloudflare Pages + Workers AI. O plano Workers Free informa 100.000 requisições
por dia e a cota gratuita diária de Workers AI é limitada por neurônios/modelo.
Consulte os limites atuais antes de uso contínuo:
https://developers.cloudflare.com/workers-ai/platform/pricing/
https://developers.cloudflare.com/workers/platform/pricing/

COMO PUBLICAR (PRECISA DE UMA CONTA CLOUDFLARE)
1. No celular, crie/acesse uma conta em https://dash.cloudflare.com/
2. Para publicar funções de backend junto com os arquivos, use GitHub:
   https://github.com/ — crie um repositório privado chamado estudio-ia.
3. Envie o conteúdo deste ZIP para esse repositório, mantendo as pastas public/
   e functions/ e o arquivo wrangler.toml na raiz.
4. No Cloudflare, abra Workers & Pages > Create > Pages > Connect to Git.
5. Selecione o repositório estudio-ia. Configure:
   Build command: (deixe vazio)
   Build output directory: public
6. Depois da publicação, abra as configurações do projeto Pages > Settings >
   Functions > Workers AI e vincule o binding com o nome EXATO: AI.
   Se o painel pedir configuração via wrangler, mantenha o binding [ai] AI.
7. Faça um novo deploy. Teste criando um tema curto.

OBSERVAÇÃO
O envio de arquivos ao GitHub pelo navegador do celular pode ser feito pelo site,
mas enviar uma pasta inteira pode ser trabalhoso. Se preferir, faça o upload dos
arquivos preservando a estrutura. Não compartilhe tokens, senhas ou chaves aqui.

TESTE LOCAL
Abra public/index.html em um navegador. O histórico e a interface funcionam,
mas o navegador pode restringir alguns recursos de PWA em arquivo local e a
rota /api/generate não existirá sem o servidor publicado.
