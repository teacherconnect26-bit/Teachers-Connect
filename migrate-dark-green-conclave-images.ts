import fs from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

loadEnvConfig(process.cwd());

const attachmentRoot = String.raw`C:\Users\elite\AppData\Roaming\Code\agentSessionData\d6d13c94-6c73-452a-9a4d-e5eb63e03ae1\attachments`;

const images = [
  {
    publicId: "conclave-2027-registration",
    folder: "fd7ced90-89bf-4d70-ba0b-5f93bd35dd47",
    filename: "Teachers Connect Registration Poster (1).png",
    alt: "Register for the National Education Conclave 2027 using the QR code",
  },
  {
    publicId: "conclave-2027-date-venue",
    folder: "ee17aff2-a366-4847-845b-cd1bf64bce9e",
    filename: "dark_green_date_venue_8k.jpg",
    alt: "National Education Conclave 2027 date and venue",
  },
  {
    publicId: "conclave-2027-zee-news",
    folder: "082c2331-4ee2-47b5-bd36-3c5ce098add0",
    filename: "dark_green_collaboration_8k.jpg",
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
    gallery.push({ url: uploaded.secure_url, publicId: uploaded.public_id, alt: image.alt });
    console.log(`Uploaded ${image.filename}`);
  }

  const result = await supabase.from("posts").upsert({
    id: "national-education-conclave-2027-dark-green",
    kind: "update",
    title: "National Education Conclave 2027",
    date: "2027-01-10",
    summary: "Registration, date, venue and media partnership.",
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

  const updates = [
    ["national-education-conclave-2027-dark-green", 0],
    ["national-education-conclave-2027-featured", 1],
    ["national-education-conclave-2027", 2],
    ["guru-vandanam-2026", 3],
  ] as const;
  for (const [id, sortOrder] of updates) {
    const update = await supabase.from("posts").update({ sort_order: sortOrder }).eq("id", id);
    if (update.error) throw update.error;
  }
  console.log("Dark-green conclave update saved.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
