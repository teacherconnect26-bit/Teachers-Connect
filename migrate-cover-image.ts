import fs from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

loadEnvConfig(process.cwd());

const imagePath = String.raw`C:\Users\elite\Downloads\Emerald and Gold Panel Discussion.png`;

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

async function main() {
  await fs.access(imagePath);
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
  const uploaded = await cloudinary.uploader.upload(imagePath, {
    folder: "teachers-connect/site",
    public_id: "education-conclave-cover",
    overwrite: true,
    resource_type: "image",
    quality: "100",
  });

  const settingsResponse = await supabase.from("site_settings").select("content").eq("id", 1).single();
  if (settingsResponse.error) throw settingsResponse.error;
  const settingsUpdate = await supabase.from("site_settings").update({
    content: {
      ...settingsResponse.data.content,
      heroImageUrl: uploaded.secure_url,
      heroImagePublicId: uploaded.public_id,
      heroImageAlt: "Education leaders participating in a panel discussion",
    },
  }).eq("id", 1);
  if (settingsUpdate.error) throw settingsUpdate.error;

  const eventUpdate = await supabase.from("event").update({
    hero_image_url: uploaded.secure_url,
    hero_image_public_id: uploaded.public_id,
    hero_image_alt: "Education leaders participating in a panel discussion",
  }).eq("id", 1);
  if (eventUpdate.error) throw eventUpdate.error;

  console.log(`Cover image updated: ${uploaded.secure_url}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
