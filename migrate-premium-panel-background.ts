import fs from "node:fs/promises";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

loadEnvConfig(process.cwd());

const imagePath = String.raw`C:\Users\elite\AppData\Roaming\Code\agentSessionData\d6d13c94-6c73-452a-9a4d-e5eb63e03ae1\attachments\2cd9a503-37e4-486a-a9c2-05cd195fe083\Screenshot 2026-12-16 153159.png`;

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
    public_id: "conclave-premium-background",
    overwrite: true,
    resource_type: "image",
    quality: "100",
  });
  const settings = await supabase.from("site_settings").select("content").eq("id", 1).single();
  if (settings.error) throw settings.error;
  const update = await supabase.from("site_settings").update({
    content: {
      ...settings.data.content,
      premiumPanelBackgroundUrl: uploaded.secure_url,
      premiumPanelBackgroundPublicId: uploaded.public_id,
    },
  }).eq("id", 1);
  if (update.error) throw update.error;
  console.log(`Premium panel background updated: ${uploaded.secure_url}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
