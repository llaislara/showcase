# Portfólio — Laís Lara, Technical Product Manager

Site estático no **GitHub Pages** (`https://llaislara.github.io/showcase/`), refeito
em 31/12/2026 a partir do texto e dos protótipos da Laís: layout em **quadro kanban**
(colunas de seções com cards clicáveis), filtros por tema, modal de detalhe com abas
"Visão Geral & Decisões" / "Resultados & Evidência", animações de reveal, contadores
e transições (respeitando `prefers-reduced-motion`), e currículo em PDF para download
(`curriculo-lais-lara-tpm.pdf`).

## Como editar pelo painel (CMS)

1. Acesse `https://llaislara.github.io/showcase/admin/` e entre com o GitHub
   (autorize o app "Portfolio CMS" na primeira vez).
2. Escolha a coleção, edite e clique em **Publicar**. Cada publicação vira um
   commit neste repositório e o site atualiza sozinho em ~1 minuto.

O site lê os JSONs de `content/` em runtime e sobrepõe ao conteúdo embutido no
`index.html` (que funciona como reserva: se um JSON falhar, o site nunca fica vazio).

### O que é editável pelo painel

| Coleção no painel | Arquivo | Onde aparece no site |
|---|---|---|
| Textos principais | `content/textos.json` | Título e textos de abertura (hero), título/texto do contato, e-mail e links de LinkedIn/GitHub |
| Cases de produto | `content/cases.json` | Cards CASE-01…04 e o modal completo (detalhe, resultados, métricas, etiquetas, botão) |
| Trajetória profissional | `content/experience.json` | Cards da coluna 04 e o modal de cada cargo |
| Projetos técnicos | `content/projects.json` | Conteúdo do modal do card TECH-01 |
| Publicações | `content/publications.json` | Seção 07 completa (grupos e referências com links) |

Formatação dos campos de texto longo: parágrafos separados por linha em branco;
linhas começando com `- ` viram lista; uma linha curta isolada vira subtítulo.

### O que NÃO está no CMS (editar no código)

Cards das colunas Sobre & Atuação, Como Trabalho, Liderança & Formação, Stack,
Publicações (resumo) e Currículo; estatísticas do hero; estrutura/visual do quadro.
Os arquivos `content/site.*.json` e `content/resume.*.json` são da versão anterior
e não são mais lidos pelo site.

## Estrutura

```
index.html                     página do portfólio (layout kanban + reserva de conteúdo)
curriculo-lais-lara-tpm.pdf    currículo para download
content/                       conteúdo editável em JSON (lido pelo site)
admin/                         painel Decap CMS (/admin)
uploads/                       imagens enviadas pelo painel
worker/oauth-proxy.js          proxy de login (Cloudflare Worker gratuito)
.nojekyll                      serve os arquivos como estão, sem processamento Jekyll
```

## Instalação (já feita; referência)

1. **GitHub Pages**: Settings → Pages → *Deploy from a branch* → `main` / raiz.
2. **Worker de login**: `worker/oauth-proxy.js` publicado num Cloudflare Worker
   (plano gratuito), com os secrets `GITHUB_OAUTH_CLIENT_ID` e
   `GITHUB_OAUTH_CLIENT_SECRET`.
3. **GitHub OAuth App** "Portfolio CMS":
   - Homepage URL: `https://llaislara.github.io/showcase/`
   - Authorization callback URL: `https://portfolio-cms-auth.llaislara.workers.dev/callback`
4. **Painel**: `admin/config.yml` aponta `base_url` para o Worker acima.

Nunca compartilhe o Client Secret nem tokens: eles ficam só nos secrets do
Cloudflare. O Worker só entrega o token de login para a origem
`https://llaislara.github.io` e pede apenas o escopo `public_repo`.
