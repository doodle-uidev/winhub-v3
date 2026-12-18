/**
 * Cloudflare Pages Function: 회사소개서 PDF 다운로드 엔드포인트
 * Endpoint: GET /api/brochure
 */
export async function onRequestGet(context) {
  const { env, request } = context;
  const assetUrl = new URL("/assets/docs/winhub-company-profile.pdf", request.url);

  const assetRes = await env.ASSETS.fetch(assetUrl);
  if (!assetRes.ok) {
    return new Response(
      JSON.stringify({ error: "Company profile PDF not found." }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  const headers = new Headers(assetRes.headers);
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", 'attachment; filename="WINHUB_Company_Profile.pdf"');
  headers.set("Cache-Control", "private, no-store");

  return new Response(assetRes.body, {
    status: 200,
    headers,
  });
}
