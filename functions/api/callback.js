/**
 * Cloudflare Pages Function: GitHub OAuth Callback Handler
 * Endpoint: GET /api/callback
 */
export async function onRequestGet(context) {
  const { env, request } = context;
  const url = new URL(request.url);

  const code = url.searchParams.get("code");
  const errorParam = url.searchParams.get("error");

  if (errorParam) {
    return renderResponse("error", { error: errorParam, description: url.searchParams.get("error_description") });
  }

  if (!code) {
    return renderResponse("error", { error: "No authorization code provided from GitHub." });
  }

  const clientId = env.GITHUB_CLIENT_ID;
  const clientSecret = env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return renderResponse("error", { error: "GITHUB_CLIENT_ID or GITHUB_CLIENT_SECRET is missing." });
  }

  try {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code: code
      })
    });

    const tokenData = await tokenRes.json();

    if (tokenData.error) {
      return renderResponse("error", tokenData);
    }

    if (tokenData.access_token) {
      return renderResponse("success", {
        token: tokenData.access_token,
        provider: "github"
      });
    }

    return renderResponse("error", { error: "Failed to obtain access token from GitHub." });
  } catch (err) {
    return renderResponse("error", { error: err.message });
  }
}

/**
 * Returns HTML payload expected by Decap CMS window.postMessage protocol
 */
function renderResponse(status, content) {
  const messageData = JSON.stringify(content);
  const html = `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <title>WINHUB Decap CMS Authorization</title>
</head>
<body>
  <script>
    (function() {
      function receiveMessage(e) {
        window.opener.postMessage(
          'authorization:github:${status}:${messageData}',
          e.origin
        );
        window.removeEventListener("message", receiveMessage, false);
      }
      window.addEventListener("message", receiveMessage, false);
      window.opener.postMessage("authorizing:github", "*");
    })();
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" }
  });
}

