// Lista as fotos da pasta pública do Google Drive da Vózinha.
// O site chama /.netlify/functions/fotos e liga cada foto ao produto de mesmo nome.
const PASTA = "1w5qL5rsV42UBWwHyZIdmzfI_C3WLRHiF";

const decode = s => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

export default async () => {
  const headers = { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*" };
  try {
    const r = await fetch(`https://drive.google.com/embeddedfolderview?id=${PASTA}`, {
      headers: { "user-agent": "Mozilla/5.0 (cardapio-vozinha)", "accept-language": "pt-BR" },
    });
    if (!r.ok) throw new Error("Drive respondeu " + r.status);
    const html = await r.text();
    const fotos = [];
    const re = /id="entry-([\w-]{20,})"[\s\S]*?class="flip-entry-title"[^>]*>([^<]+)</g;
    let m;
    while ((m = re.exec(html))) fotos.push({ id: m[1], nome: decode(m[2]).trim() });
    return new Response(JSON.stringify({ fotos }), {
      headers: { ...headers, "cache-control": "public, max-age=60, s-maxage=60" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ fotos: [], erro: String(e.message || e) }), { status: 200, headers });
  }
};
