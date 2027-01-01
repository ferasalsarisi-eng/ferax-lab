export async function onRequest({ request, params }) {
  const path = params.path || "";
  const incoming = new URL(request.url);
  const upstream = new URL(
    `https://fantasy.premierleague.com/api/${path}/`
  );

  incoming.searchParams.forEach((value, key) => {
    upstream.searchParams.set(key, value);
  });

  const response = await fetch(upstream.toString());

  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set("Cache-Control", "public, max-age=120");

  return new Response(response.body, {
    status: response.status,
    headers
  });
}
