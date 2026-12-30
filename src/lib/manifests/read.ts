import { connection } from "next/server";

import { manifestKey, type Manifest } from "./shared";

const headers = {
  "Access-Control-Allow-Credentials": "true",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET",
  "Access-Control-Allow-Headers":
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version",
  "Content-Type": "application/json",
};

export async function readManifest(name: Manifest) {
  await connection();
  try {
    const prefix = process.env.NEXT_PUBLIC_CF_R2_SRC_PREFIX;
    if (!prefix) throw new Error("Missing NEXT_PUBLIC_CF_R2_SRC_PREFIX");

    const url = new URL(manifestKey(name), prefix);
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok)
      throw new Error(`Manifest fetch failed: ${response.status}`);

    const json = await response.text();
    const value = JSON.parse(json);
    if (
      !value ||
      typeof value !== "object" ||
      Array.isArray(value) !== (name === "notifications")
    ) {
      throw new Error("Invalid manifest");
    }
    return new Response(json, {
      headers: {
        ...headers,
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=30",
      },
    });
  } catch (error) {
    console.error("Could not read manifest", name, error);
    // Older clients parse every response as data. An empty body triggers their fallback.
    return new Response(null, {
      status: 503,
      headers: {
        ...headers,
        "Cache-Control": "no-store",
        "Retry-After": "60",
      },
    });
  }
}

export function emptyKeys() {
  return new Response("Empty keys", {
    status: 400,
    headers: { ...headers, "Cache-Control": "no-store" },
  });
}
