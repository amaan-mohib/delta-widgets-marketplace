import { readManifest, emptyKeys } from "@/lib/manifests/read";

export async function GET(request: Request) {
  if (!new URL(request.url).searchParams.has("keys")) return emptyKeys();
  return readManifest("updates");
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
