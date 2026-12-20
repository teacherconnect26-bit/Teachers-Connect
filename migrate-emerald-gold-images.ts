import fs from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

loadEnvConfig(process.cwd());

const attachmentRoot = String.raw`C:\Users\elite\AppData\Roaming\Code\agentSessionData\d6d13c94-6c73-452a-9a4d-e5eb63e03ae1\attachments`;

const images = [
  {
    publicId: "emerald-gold-teachers-connect-collaboration",
    folder: "67d8e8a4-42f9-47aa-9a3e-fad78847bf0a",
    filename: "Emerald and Gold Teachers Connect Collaboration Poster-3.png",
    alt: "Teachers Connect in collaboration with Zee News",
  },
  {
    publicId: "emerald-gold-education-conclave-2",
    folder: "9792771f-d1a7-4001-850a-e807476c5740",
    filename: "Emerald and Gold Education Conclave Poster-2.png",
    alt: "Education Conclave and School Excellence Awards in association with United Schools Protection Forum",
  },
  {
    publicId: "emerald-gold-education-conclave-1",
    folder: "46f04c45-f34c-465e-8d75-3fe7c94cb850",
    filename: "Emerald and Gold Education Conclave Poster-1.png",
    alt: "Education Conclave and School Excellence Awards with Zee News",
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
    id: "education-conclave-emerald-gold",
    kind: "update",
    title: "Education Conclave 2027",
    date: "2027-01-10",
    summary: "Education Conclave & School Excellence Awards 2027.",
    body: "Education Conclave & School Excellence Awards 2027.",
    image_url: gallery[0].url,
    image_public_id: gallery[0].publicId,
    image_alt: gallery[0].alt,
    media_gallery: gallery,
    video_url: "",
    video_public_id: "",
    link_label: "",
    link_url: "",
    published: true,
    sort_order: 3,
  }, { onConflict: "id" });
  if (result.error) throw result.error;

  const guruOrder = await supabase.from("posts").update({ sort_order: 0 }).eq("id", "guru-vandanam-2026");
  if (guruOrder.error) throw guruOrder.error;
  const earlierOrder = await supabase.from("posts").update({ sort_order: 1 }).eq("id", "national-education-conclave-2027");
  if (earlierOrder.error) throw earlierOrder.error;
  const featuredOrder = await supabase.from("posts").update({ sort_order: 2 }).eq("id", "national-education-conclave-2027-featured");
  if (featuredOrder.error) throw featuredOrder.error;
  console.log("Emerald-and-gold update added after the existing updates.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
