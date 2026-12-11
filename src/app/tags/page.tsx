import Hero from "@/components/hero";
import RootLayout from "@/components/root-layout";
import models from "@/lib/db/models";
import { Suspense } from "react";
import TagList from "./components/tag-list";
import db, { Table } from "@/lib/db";
import Loader from "@/components/loader";
import { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

export const metadata: Metadata = {
  title: "Tags",
};

const TagListPage = async (props: PageProps<"/tags">) => {
  "use cache";
  cacheLife("max");
  cacheTag("widgets");

  const searchParams = await props.searchParams;

  const page = Number(searchParams.page || 1);
  const limit = 30;
  const offset = (page - 1) * limit;

  const [tags, totalRes, totalWidgets] = await Promise.all([
    models
      .Categories()
      .where("count", ">", 0)
      .orderBy("count", "desc")
      .limit(limit)
      .offset(offset),
    models.Categories().where("count", ">", 0).count("id").first(),
    (await models
      .Widgets("w")
      .join({ wv: Table.WidgetVersions }, "wv.id", "w.latest_version_id")
      .where("wv.status", "PUBLISHED")
      .count("w.id")
      .first()) as any,
  ]);
  const total = Number(totalRes?.count ?? 0);
  const tagsIds = tags.map((item) => item.id);
  const thumbs: { category_id: number; screenshot_src: string }[] = await db
    .from(
      models
        .WidgetVersionCategories("wvc")
        .select(
          "wvc.category_id",
          db.raw("max(wvc.widget_version_id) as version_id"),
        )
        .join({ wv: Table.WidgetVersions }, "wvc.widget_version_id", "wv.id")
        .where("wv.status", "PUBLISHED")
        .whereIn("wvc.category_id", tagsIds)
        .groupBy("wvc.category_id")
        .as("c"),
    )
    .select(
      "c.category_id",
      models
        .Assets("a")
        .join({ wva: Table.WidgetVersionAssets }, "a.id", "wva.asset_id")
        .whereRaw("wva.widget_version_id = c.version_id")
        .where("a.asset_type", "SCREENSHOT")
        .orderBy("wva.sort_order")
        .limit(1)
        .select("a.src")
        .as("screenshot_src"),
    );
  const thumbMap: Record<number, string> = {};
  thumbs.forEach((thumb) => {
    thumbMap[thumb.category_id] = thumb.screenshot_src;
  });

  return (
    <div>
      <TagList
        tags={tags}
        total={total}
        page={page}
        thumbMap={thumbMap}
        totalWidgets={Number(totalWidgets?.count ?? 0)}
      />
    </div>
  );
};

export default async function Tags(props: PageProps<"/tags">) {
  return (
    <RootLayout>
      <main className="container mx-auto px-4 sm:px-6 lg:px-8">
        <Hero tab="tags" />
        <Suspense fallback={<Loader />}>
          <TagListPage {...props} />
        </Suspense>
      </main>
    </RootLayout>
  );
}
