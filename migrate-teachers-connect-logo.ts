import fs from "node:fs/promises";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

loadEnvConfig(process.cwd());

const logoPath = String.raw`C:\Users\elite\OneDrive\Desktop\LOGOS\Teachers_Connect_8K.pdf`;

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

async function main() {
  await fs.access(logoPath);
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

  const uploaded = await cloudinary.uploader.upload(logoPath, {
    folder: "teachers-connect/site",
    public_id: "teachers-connect-logo",
    overwrite: true,
    resource_type: "image",
    format: "png",
  });
  const logoUrl = uploaded.secure_url.replace(/\.pdf(?:\?.*)?$/i, ".png");

  const settings = await supabase.from("site_settings").select("content").eq("id", 1).single();
  if (settings.error) throw settings.error;
  const update = await supabase.from("site_settings").update({
    content: {
      ...settings.data.content,
      brandLogoUrl: logoUrl,
      brandLogoPublicId: uploaded.public_id,
      brandLogoAlt: "Teachers Connect logo",
    },
  }).eq("id", 1);
  if (update.error) throw update.error;
  console.log(`Teachers Connect logo updated: ${logoUrl}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
