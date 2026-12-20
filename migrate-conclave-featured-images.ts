import fs from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

loadEnvConfig(process.cwd());

const attachmentRoot = String.raw`C:\Users\elite\AppData\Roaming\Code\agentSessionData\d6d13c94-6c73-452a-9a4d-e5eb63e03ae1\attachments`;

const images = [
  {
    publicId: "national-conclave-enrollment-qr",
    folder: "fd29f257-9011-41af-82c8-31ab49430f67",
    filename: "Elegant Teacher Enrollment QR Poster-3.png",
    alt: "Enroll now for the National Education Conclave 2027",
  },
  {
    publicId: "national-conclave-2027-poster",
    folder: "efb8d383-8b2b-46cc-b428-5e16bd2ef900",
    filename: "National Education Conclave 2027-2.png",
    alt: "National Education Conclave and School Excellence Awards 2027",
  },
  {
    publicId: "national-conclave-zee-news",
    folder: "0efe65f3-05db-4bcb-b809-9af1c0e2118c",
    filename: "Teachers Connect with Zee Telugu News-1.png",
    alt: "Teachers Connect in collaboration with Zee Telugu News",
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

  const result = await supabase.from("posts").upsert({
    id: "national-education-conclave-2027-featured",
    kind: "update",
    title: "National Education Conclave 2027",
    date: "2027-01-10",
    summary: "10 January 2027 · Venue to be announced.",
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
  if (result.error) throw result.error;

  const order = await supabase.from("posts").update({ sort_order: 0 }).eq("id", "national-education-conclave-2027");
  if (order.error) throw order.error;
  const guruOrder = await supabase.from("posts").update({ sort_order: 1 }).eq("id", "guru-vandanam-2026");
  if (guruOrder.error) throw guruOrder.error;
  console.log("Featured conclave images updated before Guru Vandanam.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
