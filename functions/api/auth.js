/**
 * Cloudflare Pages Function: GitHub OAuth Authorize Redirect
 * Endpoint: GET /api/auth
 */
export async function onRequestGet(context) {
  const { env, request } = context;
  const url = new URL(request.url);

  const clientId = env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return new Response(
      JSON.stringify({ error: "GITHUB_CLIENT_ID environment variable is missing on Cloudflare Pages." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  // Generate random state for CSRF mitigation
  const state = Math.random().toString(36).substring(2, 15);

  const authUrl = new URL("https://github.com/login/oauth/authorize");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", `${url.origin}/api/callback`);
  authUrl.searchParams.set("scope", "repo,user");
  authUrl.searchParams.set("state", state);

  return Response.redirect(authUrl.toString(), 302);
}

