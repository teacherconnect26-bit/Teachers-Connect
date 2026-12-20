import fs from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

loadEnvConfig(process.cwd());

const attachmentRoot = String.raw`C:\Users\elite\AppData\Roaming\Code\agentSessionData\d6d13c94-6c73-452a-9a4d-e5eb63e03ae1\attachments`;

const images = [
  {
    publicId: "national-conclave-collaboration",
    folder: "886fb00c-022d-444c-9f24-3b5ecf0094ce",
    filename: "collaboration_separate_8k.jpg",
    alt: "Teachers Connect proudly in collaboration with Zee News",
  },
  {
    publicId: "national-conclave-date-venue",
    folder: "de3754f4-ee31-4027-b7af-13000c698126",
    filename: "date_venue_separate_8k.jpg",
    alt: "National Education Conclave and School Excellence Awards 2027 date and venue",
  },
  {
    publicId: "national-conclave-registration",
    folder: "28590f5f-9e36-4a59-8aea-d35350dd17eb",
    filename: "registration_separate_8k.jpg",
    alt: "Enroll now for the National Education Conclave and School Excellence Awards 2027",
  },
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
  for (const image of images) {
    const filePath = path.join(attachmentRoot, image.folder, image.filename);
    await fs.access(filePath);
    const uploaded = await cloudinary.uploader.upload(filePath, {
      folder: "teachers-connect/posts",
      public_id: image.publicId,
      overwrite: true,
      resource_type: "image",
      quality: "100",
    });
    gallery.push({
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      alt: image.alt,
    });
    console.log(`Uploaded ${image.filename}`);
  }

  const update = await supabase.from("posts").upsert({
    id: "national-education-conclave-2027",
    kind: "update",
    title: "National Education Conclave 2027",
    date: "2027-01-10",
    summary: "10 January 2027 • Venue to be announced.",
    body: "National Education Conclave & School Excellence Awards 2027.",
    image_url: gallery[0].url,
    image_public_id: gallery[0].publicId,
    image_alt: gallery[0].alt,
    media_gallery: gallery,
    video_url: "",
    video_public_id: "",
    link_label: "",
    link_url: "",
    published: true,
    sort_order: 0,
  }, { onConflict: "id" });
  if (update.error) throw update.error;

  const reorder = await supabase.from("posts").update({ sort_order: 1 }).eq("id", "guru-vandanam-2026");
  if (reorder.error) throw reorder.error;
  console.log("National Education Conclave 2027 update saved.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
