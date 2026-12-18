import GalleryContent from "@/app/components/gallery/GalleryContent";
import { getSection } from "@/server/cms";

/* Gallery photos & videos are managed from the admin panel (/admin/gallery) */
export default async function GalleryPage() {
  const { categories, items, stack } = await getSection("gallery");
  return <GalleryContent categories={categories} items={items} stack={stack} />;
}
