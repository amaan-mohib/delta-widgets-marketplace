import models from "@/lib/db/models";
import { cacheLife, cacheTag } from "next/cache";
import { NextRequest } from "next/server";

const getNotifications = async () => {
  "use cache";
  cacheLife("weeks");
  cacheTag("notifications");

  return await models.Notifications().orderBy("created_at", "desc");
};

export const GET = async (_req: NextRequest) => {
  const headerArr = [
    { key: "Access-Control-Allow-Credentials", value: "true" },
    { key: "Access-Control-Allow-Origin", value: "*" },
    { key: "Access-Control-Allow-Methods", value: "GET" },
    {
      key: "Cache-Control",
      value: "public, s-maxage=3600, stale-while-revalidate=30",
    },
    {
      key: "Access-Control-Allow-Headers",
      value:
        "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version",
    },
    {
      key: "Content-Type",
      value: "application/json",
    },
  ];
  const headers = new Headers();
  headerArr.forEach((h) => {
    headers.set(h.key, h.value);
  });

  const res = await getNotifications();

  return new Response(JSON.stringify(res), {
    headers,
  });
};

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
