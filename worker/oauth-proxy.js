// Proxy OAuth do Decap CMS (GitHub) para Cloudflare Workers.
//
// Por que ele existe: o login do Decap no GitHub Pages precisa trocar o
// "code" do OAuth por um token usando o segredo do OAuth App — e segredo
// não pode ficar no navegador. Este Worker faz só isso.
//
// Variáveis de ambiente (secrets) exigidas no Cloudflare:
//   GITHUB_OAUTH_CLIENT_ID
//   GITHUB_OAUTH_CLIENT_SECRET
//
// Rotas:
//   GET /auth      -> redireciona para o GitHub (scope public_repo, state em cookie)
//   GET /callback  -> valida o state, troca code por token e devolve ao painel
//
// Segurança: o token só é entregue via postMessage para a origem
// https://llaislara.github.io (onde o painel /admin está hospedado).

const ALLOWED_ORIGIN = "https://llaislara.github.io";
const SCOPE = "public_repo";
const STATE_COOKIE = "decap_oauth_state";

function randomState() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function parseCookies(request) {
  const header = request.headers.get("Cookie") || "";
  const cookies = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) cookies[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return cookies;
}

function timingSafeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function htmlResponse(body, status = 200, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

// Página que entrega o resultado ao painel Decap via postMessage,
// somente para a origem permitida.
function postMessagePage(message) {
  const safe = JSON.stringify(message);
  const origin = JSON.stringify(ALLOWED_ORIGIN);
  return htmlResponse(`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Autenticação</title></head>
<body>
<p>Autenticação concluída. Você pode fechar esta janela.</p>
<script>
(function () {
  var message = ${safe};
  var allowedOrigin = ${origin};
  function receive(event) {
    if (event.origin !== allowedOrigin) return;
    window.removeEventListener("message", receive, false);
    if (window.opener) window.opener.postMessage(message, allowedOrigin);
  }
  window.addEventListener("message", receive, false);
  if (window.opener) window.opener.postMessage("authorizing:github", allowedOrigin);
})();
</script>
</body></html>`);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (!env.GITHUB_OAUTH_CLIENT_ID || !env.GITHUB_OAUTH_CLIENT_SECRET) {
      return htmlResponse("<p>Worker sem as variáveis GITHUB_OAUTH_CLIENT_ID / GITHUB_OAUTH_CLIENT_SECRET.</p>", 500);
    }

    if (url.pathname === "/auth") {
      const state = randomState();
      const authorize = new URL("https://github.com/login/oauth/authorize");
      authorize.searchParams.set("client_id", env.GITHUB_OAUTH_CLIENT_ID);
      authorize.searchParams.set("redirect_uri", url.origin + "/callback");
      authorize.searchParams.set("scope", SCOPE);
      authorize.searchParams.set("state", state);
      return new Response(null, {
        status: 302,
        headers: {
          Location: authorize.toString(),
          "Set-Cookie":
            STATE_COOKIE + "=" + state +
            "; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600",
          "Cache-Control": "no-store",
        },
      });
    }

    if (url.pathname === "/callback") {
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      const cookies = parseCookies(request);
      const clearCookie =
        STATE_COOKIE + "=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0";

      if (!code || !timingSafeEqual(state || "", cookies[STATE_COOKIE] || "")) {
        const page = postMessagePage(
          'authorization:github:error:{"message":"state inválido ou code ausente"}'
        );
        page.headers.set("Set-Cookie", clearCookie);
        return page;
      }

      let token = null;
      try {
        const res = await fetch("https://github.com/login/oauth/access_token", {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "User-Agent": "decap-cms-oauth-proxy",
          },
          body: JSON.stringify({
            client_id: env.GITHUB_OAUTH_CLIENT_ID,
            client_secret: env.GITHUB_OAUTH_CLIENT_SECRET,
            code,
            redirect_uri: url.origin + "/callback",
          }),
        });
        const data = await res.json();
        token = data && data.access_token ? data.access_token : null;
      } catch (e) {
        token = null;
      }

      const message = token
        ? "authorization:github:success:" +
          JSON.stringify({ token, provider: "github" })
        : 'authorization:github:error:{"message":"falha ao trocar code por token"}';
      const page = postMessagePage(message);
      page.headers.set("Set-Cookie", clearCookie);
      return page;
    }

    return htmlResponse("<p>Proxy OAuth do Decap CMS. Use /auth para entrar.</p>", 404);
  },
};
