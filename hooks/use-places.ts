import { useEffect, useRef, useState } from "react";

// Empty on the website. On a phone build, set it to your Vercel address.
const BASE = process.env.EXPO_PUBLIC_API_URL ?? "";
const MAYNOOTH = { lat: 53.3813, lng: -6.5918 };
const PRICES: Record<string, number> = {
  PRICE_LEVEL_INEXPENSIVE: 1,
  PRICE_LEVEL_MODERATE: 2,
  PRICE_LEVEL_EXPENSIVE: 3,
  PRICE_LEVEL_VERY_EXPENSIVE: 4,
};

export type LivePlace = {
  id: string;
  name: string;
  address: string;
  kind: string;
  price: number; // 0 means Google has no price
  rating: string;
  image: string;
  credit: string;
};

function getPosition(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve) => {
    const geo = globalThis.navigator?.geolocation;
    if (!geo) return resolve(MAYNOOTH);
    geo.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => resolve(MAYNOOTH),
      { timeout: 8000 },
    );
  });
}

function kmBetween(a: { lat: number; lng: number }, lat: number, lng: number) {
  const rad = Math.PI / 180;
  const x = (lng - a.lng) * rad * Math.cos(((lat + a.lat) / 2) * rad);
  const y = (lat - a.lat) * rad;
  return Math.sqrt(x * x + y * y) * 6371;
}

export function usePlaces(query: string, enabled: boolean) {
  const [places, setPlaces] = useState<LivePlace[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const loaded = useRef("");

  useEffect(() => {
    if (!enabled || query === loaded.current) return;
    let cancelled = false;
    // Wait until typing stops, so each letter doesn't use up a search.
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const here = await getPosition();
        const res = await fetch(`${BASE}/api/places?q=${encodeURIComponent(query)}&lat=${here.lat}&lng=${here.lng}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        const results: LivePlace[] = (data.places ?? [])
          .filter((p: any) => p.location && kmBetween(here, p.location.latitude, p.location.longitude) <= 10)
          .map((p: any) => ({
            id: p.id,
            name: p.displayName?.text ?? "Unnamed place",
            address: p.shortFormattedAddress ?? "",
            kind: p.primaryTypeDisplayName?.text ?? "Place",
            price: PRICES[p.priceLevel] ?? 0,
            rating: p.rating ? p.rating.toFixed(1) : "—",
            image: p.photos?.[0] ? `${BASE}/api/photo?name=${encodeURIComponent(p.photos[0].name)}` : "",
            credit: p.photos?.[0]?.authorAttributions?.[0]?.displayName ?? "",
          }));
        if (!cancelled) {
          loaded.current = query;
          setPlaces(results);
        }
      } catch {
        if (!cancelled) {
          setPlaces([]);
          setError("Couldn't load places. Try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 800);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, enabled]);

  return { places, loading, error };
}
