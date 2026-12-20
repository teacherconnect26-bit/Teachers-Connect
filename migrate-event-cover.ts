import fs from "node:fs/promises";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

loadEnvConfig(process.cwd());

const imagePath = String.raw`C:\Users\elite\AppData\Roaming\Code\agentSessionData\d6d13c94-6c73-452a-9a4d-e5eb63e03ae1\attachments\241569c6-3433-464d-a2f9-65b7f7c756e2\Screenshot 2026-12-16 174547.png`;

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
    public_id: "event-details-gold-cover",
    overwrite: true,
    resource_type: "image",
    quality: "100",
  });
  const result = await supabase.from("event").update({
    hero_image_url: uploaded.secure_url,
    hero_image_public_id: uploaded.public_id,
    hero_image_alt: "Gold gradient event-details cover",
  }).eq("id", 1);
  if (result.error) throw result.error;
  console.log(`Event cover updated: ${uploaded.secure_url}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
