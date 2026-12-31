// Turns a Google photo name into the real picture, keeping the key private.
export async function GET(request: Request) {
  const name = new URL(request.url).searchParams.get("name") ?? "";
  if (!/^places\/[\w-]+\/photos\/[\w-]+$/.test(name)) {
    return new Response("Bad photo name", { status: 400 });
  }
  const response = await fetch(
    `https://places.googleapis.com/v1/${name}/media?maxWidthPx=800&skipHttpRedirect=true`,
    { headers: { "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY ?? "" } },
  );
  if (!response.ok) return new Response("Photo not found", { status: 404 });
  const { photoUri } = (await response.json()) as { photoUri: string };
  return Response.redirect(photoUri, 302);
}
