import { PutObjectCommand } from "@aws-sdk/client-s3";
import { Table } from "@/lib/db";
import { S3, S3_BUCKET } from "@/lib/storage";
import { manifestKey, type Manifest } from "./shared";
import models from "../db/models";

async function getData(name: Manifest) {
  if (name === "notifications") {
    return await models.Notifications().orderBy("created_at", "desc");
  }

  const widgets = await models
    .Widgets("w")
    .select("wv.version", "wv.revision", "w.key")
    .join({ wv: Table.WidgetVersions }, "wv.id", "w.latest_version_id")
    .where("wv.status", "PUBLISHED");
  return Object.fromEntries(
    widgets.map(({ key, version, revision }) => [key, { version, revision }]),
  );
}

async function publish(name: Manifest) {
  const data = await getData(name);

  await S3.send(
    new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: manifestKey(name),
      Body: JSON.stringify(data),
      ContentType: "application/json",
      CacheControl: "public, max-age=300",
    }),
    { abortSignal: AbortSignal.timeout(10000) },
  );
  return Object.keys(data).length;
}

export async function refreshManifest(name: Manifest) {
  try {
    return { ok: true, count: await publish(name) } as const;
  } catch (error) {
    console.error(
      "Manifest publication failed. Regenerate from Admin.",
      name,
      error,
    );
    return { ok: false } as const;
  }
}
