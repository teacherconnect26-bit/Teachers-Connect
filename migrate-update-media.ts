import fs from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

const attachmentRoot = String.raw`C:\Users\elite\AppData\Roaming\Code\agentSessionData\d6d13c94-6c73-452a-9a4d-e5eb63e03ae1\attachments`;
const videoPath = String.raw`C:\Users\elite\OneDrive\Desktop\zee album\PROMO-2026-ALL- AWARDS-FNL.mp4`;

loadEnvConfig(process.cwd());

const images = [
  ["guru-vandanam-2026-01", "508bdbce-63bd-438a-bcda-cb2e2880dc3c", "Screenshot 2026-12-14 155451.png"],
  ["guru-vandanam-2026-02", "c41e11d0-80fa-4a01-b024-6bbfc0cde215", "Screenshot 2026-12-14 155501.png"],
  ["guru-vandanam-2026-03", "1163f458-c6fd-4d13-bc2d-e9bc54f03712", "Screenshot 2026-12-14 155537.png"],
  ["guru-vandanam-2026-04", "dddb1485-792b-47a0-8791-33e5f95ba6c5", "Screenshot 2026-12-14 161320.png"],
  ["guru-vandanam-2026-05", "d49cd0ae-7b82-4f22-84bf-5b03cdc3834d", "Screenshot 2026-12-14 162616.png"],
  ["guru-vandanam-2026-06", "fe0e609c-b6d0-4316-9828-9ef597b57a32", "Screenshot 2026-12-15 192957.png"],
  ["guru-vandanam-2026-07", "b7384c0d-dee8-4d84-8d2d-fca79d0ba3d6", "Screenshot 2026-12-15 193018.png"],
  ["guru-vandanam-2026-08", "4134a6e7-11bc-4bea-bb9c-c7d3a74a2094", "Screenshot 2026-12-15 193040.png"],
  ["guru-vandanam-2026-09", "f035a252-98e0-4f1f-89e4-123869c05cdd", "Screenshot 2026-12-15 193051.png"],
  ["guru-vandanam-2026-10", "1644dafe-57b6-467d-9527-39fe30aa4454", "Screenshot 2026-12-15 193116.png"],
  ["guru-vandanam-2026-11", "ca254f92-712d-4c2e-8880-e05e7878d1cf", "Screenshot 2026-12-15 193129.png"],
] as const;

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

async function main() {
  cloudinary.config({
    cloud_name: required("CLOUDINARY_CLOUD_NAME"),
    api_key: required("CLOUDINARY_API_KEY"),
    api_secret: required("CLOUDINARY_API_SECRET"),
  });
  const supabase = createClient(
    required("NEXT_PUBLIC_SUPABASE_URL"),
    required("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false } },
  );

  const gallery = [];
  for (const [publicId, folder, filename] of images) {
    const filePath = path.join(attachmentRoot, folder, filename);
    await fs.access(filePath);
    const uploaded = await cloudinary.uploader.upload(filePath, {
      folder: "teachers-connect/posts",
      public_id: publicId,
      overwrite: true,
      resource_type: "image",
    });
    gallery.push({
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      alt: `Guru Vandanam 2026 event photograph ${gallery.length + 1}`,
    });
    console.log(`Uploaded ${filename}`);
  }

  await fs.access(videoPath);
  const video = await cloudinary.uploader.upload(videoPath, {
    folder: "teachers-connect/posts",
    public_id: "guru-vandanam-2026-promo",
    overwrite: true,
    resource_type: "video",
  });
  console.log(`Uploaded promo video: ${video.secure_url}`);

  const update = await supabase.from("posts").upsert({
    id: "guru-vandanam-2026",
    kind: "update",
    title: "Guru Vandanam 2026",
    date: "2026-12-15",
    summary: "Highlights from the Education Conclave and Teacher Awards.",
    body: "A glimpse of the Guru Vandanam 2026 Education Conclave and Teacher Awards.",
    image_url: gallery[0].url,
    image_public_id: gallery[0].publicId,
    image_alt: "Guru Vandanam 2026 Education Conclave stage",
    media_gallery: gallery,
    video_url: video.secure_url,
    video_public_id: video.public_id,
    link_label: "",
    link_url: "",
    published: true,
    sort_order: 0,
  }, { onConflict: "id" });
  if (update.error) throw update.error;

  const reorder = await supabase.from("posts").update({ sort_order: 1 }).eq("id", "education-conclave-planning");
  if (reorder.error) throw reorder.error;
  console.log("Guru Vandanam 2026 update saved.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
