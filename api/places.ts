// Runs on Vercel, so the Google key never reaches the browser.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = (params.get("q") ?? "restaurants").slice(0, 100);
  const lat = Number(params.get("lat") ?? 53.3813);
  const lng = Number(params.get("lng") ?? -6.5918);

  const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY ?? "",
      "X-Goog-FieldMask":
        "places.id,places.displayName,places.shortFormattedAddress,places.location,places.rating,places.priceLevel,places.photos,places.primaryTypeDisplayName",
    },
    body: JSON.stringify({
      textQuery: q,
      pageSize: 10,
      locationBias: { circle: { center: { latitude: lat, longitude: lng }, radius: 25000 } },
    }),
  });

  if (!response.ok) {
    console.error(await response.text());
    return Response.json({ error: "Places search failed" }, { status: 502 });
  }
  return Response.json(await response.json());
}
