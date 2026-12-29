# Portfólio — Technical Product Owner (com CMS)

Site estático no **GitHub Pages** (`https://llaislara.github.io/showcase/`) com
**Decap CMS** para editar o conteúdo sem tocar no código. Custo zero: o conteúdo
vive em arquivos JSON versionados neste repositório e publicar no painel gera um
commit, que republica o site automaticamente.

## Estrutura

```
index.html            página do portfólio (visual, animações, PT/EN)
content/              conteúdo editável (JSON)
  site.pt.json / site.en.json       textos do site
  resume.pt.json / resume.en.json   textos do currículo
  cases.json                        cases de produto
  projects.json                     projetos de desenvolvimento
  experience.json                   trajetória
  publications.json                 publicações e liderança
admin/                painel Decap CMS (/admin)
uploads/              imagens enviadas pelo painel
worker/oauth-proxy.js proxy de login (Cloudflare Worker gratuito)
.nojekyll             serve os arquivos como estão, sem processamento Jekyll
```

## Como atualizar o conteúdo

1. Acesse `https://llaislara.github.io/showcase/admin/` e entre com o GitHub.
2. Edite ou cadastre o item (case, projeto, experiência, publicação, textos).
3. Clique em **Publish**. O CMS faz o commit e o GitHub Pages atualiza o site
   em alguns segundos/minutos.

A ordem de exibição é o campo **Ordem** de cada item. Campos com sufixo
`(PT)` e `(EN)` alimentam os dois idiomas; se o EN ficar vazio, o site mostra
o texto em PT. Alguns textos aceitam HTML simples (`<strong>`, `<br>`, links) —
mantenha as tags ao editar.

## Instalação (uma única vez)

1. **GitHub Pages**: Settings → Pages → *Deploy from a branch* → `main` / raiz.
2. **Worker de login**: publique `worker/oauth-proxy.js` num Cloudflare Worker
   (plano gratuito) e cadastre os secrets `GITHUB_OAUTH_CLIENT_ID` e
   `GITHUB_OAUTH_CLIENT_SECRET` (passo 3).
3. **GitHub OAuth App**: Settings → Developer settings → OAuth Apps → New.
   - Homepage URL: `https://llaislara.github.io/showcase/`
   - Authorization callback URL: `https://SEU-WORKER.workers.dev/callback`
   - Copie o Client ID e gere o Client Secret para os secrets do Worker.
4. **Ligar o painel**: em `admin/config.yml`, troque o `base_url` placeholder
   pela URL real do Worker e faça commit.

Nunca compartilhe o Client Secret nem tokens: eles ficam só nos secrets do
Cloudflare. O Worker só entrega o token de login para a origem
`https://llaislara.github.io` e pede apenas o escopo `public_repo`.
