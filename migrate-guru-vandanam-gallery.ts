import fs from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

loadEnvConfig(process.cwd());

const attachmentRoot = String.raw`C:\Users\elite\AppData\Roaming\Code\agentSessionData\d6d13c94-6c73-452a-9a4d-e5eb63e03ae1\attachments`;

const images = [
  ["guru-vandanam-2026-01", "d7281212-07f0-47c1-8d56-938d5f871ab9", "1.png"],
  ["guru-vandanam-2026-02", "8c7f8584-2587-4a8b-a88f-649f106d1ce2", "2.png"],
  ["guru-vandanam-2026-03a", "6522d4f7-8829-455c-8910-5067c182986c", "3 (2).png"],
  ["guru-vandanam-2026-03b", "16461552-d3c4-4b34-8f78-b89b4f9e7adf", "3.png"],
  ["guru-vandanam-2026-04", "6102d98f-d127-41c2-bd16-976fdb157cf6", "4.png"],
  ["guru-vandanam-2026-07", "be1f3a70-5313-48e6-8e53-87acb47b0df6", "7.png"],
  ["guru-vandanam-2026-08", "e7643c47-52b2-4574-81fb-9248e9ec053e", "8.png"],
  ["guru-vandanam-2026-09", "7a65e3f6-57e8-467c-ae56-35239474537e", "9.png"],
  ["guru-vandanam-2026-10", "47006a63-56c8-4ec7-aac6-68868deca1e6", "10.png"],
  ["guru-vandanam-2026-11", "7110a4c9-3b8a-4d0f-a1d5-2189efb10d2a", "11.png"],
  ["guru-vandanam-2026-12", "761085f8-f531-4e1c-a285-b8a93816d9f2", "12.png"],
  ["guru-vandanam-2026-13", "2c83667a-8efa-4df7-ae10-c5c4010fc24c", "13.png"],
  ["guru-vandanam-2026-14", "e9d53af6-e503-4b5e-a0df-219a78b8a20e", "14.png"],
  ["guru-vandanam-2026-15", "7b1844c0-8845-4aa9-b6e5-2af6f62b4929", "15.png"],
  ["guru-vandanam-2026-16", "9ee0fa44-99d9-4036-9716-bc7239fa07bf", "16.png"],
  ["guru-vandanam-2026-17", "4371261c-0ec8-4fe0-a10c-04fe59100c5f", "17.png"],
  ["guru-vandanam-2026-18", "2480e554-0ab1-419f-933c-809876a88e2c", "18.png"],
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
      quality: "100",
    });
    gallery.push({
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      alt: `Guru Vandanam 2026 event photograph ${gallery.length + 1}`,
    });
    console.log(`Uploaded ${filename}`);
  }

  const current = await supabase.from("posts").select("video_url,video_public_id").eq("id", "guru-vandanam-2026").single();
  if (current.error) throw current.error;
  const update = await supabase.from("posts").update({
    image_url: gallery[0].url,
    image_public_id: gallery[0].publicId,
    image_alt: gallery[0].alt,
    media_gallery: gallery,
  }).eq("id", "guru-vandanam-2026");
  if (update.error) throw update.error;
  console.log(`Guru Vandanam gallery updated with ${gallery.length} images.`);
  console.log(`Promo video retained: ${current.data.video_url || "none"}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
