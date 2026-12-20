export async function onRequestGet(context) {
  const { env, request } = context;
  const headers = {
    "content-type": "application/json",
    "cache-control": "no-store",
  };
  if (!env || !env.VIEWS) {
    return new Response(JSON.stringify({ views: 0, bound: false }), { status: 500, headers });
  }
  const url = new URL(request.url);
  let views = parseInt((await env.VIEWS.get("views")) || "0", 10);
  if (!Number.isFinite(views)) views = 0;
  if (!url.searchParams.has("peek")) {
    views += 1;
    await env.VIEWS.put("views", String(views));
  }
  return new Response(JSON.stringify({ views, bound: true }), { status: 200, headers });
}
