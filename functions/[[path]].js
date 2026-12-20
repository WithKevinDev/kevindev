// Range-capable serving for edit.mp4: Cloudflare Pages static assets ignore
// Range requests, and Safari/WebKit refuses to play mp4s without 206 support
// (looks frozen on the poster frame). This handler slices the asset by Range.
// Everything else passes through to static assets / more specific functions.
export const onRequest = async (ctx) => {
  const { request, env } = ctx;
  const url = new URL(request.url);
  if (url.pathname !== "/edit.mp4") return ctx.next();

  const asset = await env.ASSETS.fetch(new Request(new URL("/edit.mp4", request.url)));
  const buf = await asset.arrayBuffer();
  const total = buf.byteLength;
  const baseHeaders = {
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=86400",
  };

  const range = request.headers.get("Range");
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (m) {
      let start, end;
      if (!m[1] && m[2]) {
        start = Math.max(0, total - parseInt(m[2], 10));
        end = total - 1;
      } else {
        start = m[1] ? parseInt(m[1], 10) : 0;
        end = m[2] ? parseInt(m[2], 10) : total - 1;
      }
      if (start > end || start >= total) {
        return new Response(null, {
          status: 416,
          headers: { ...baseHeaders, "Content-Range": `bytes */${total}` },
        });
      }
      end = Math.min(end, total - 1);
      return new Response(buf.slice(start, end + 1), {
        status: 206,
        headers: {
          ...baseHeaders,
          "Content-Range": `bytes ${start}-${end}/${total}`,
          "Content-Length": String(end - start + 1),
        },
      });
    }
  }
  return new Response(buf, {
    status: 200,
    headers: { ...baseHeaders, "Content-Length": String(total) },
  });
};
