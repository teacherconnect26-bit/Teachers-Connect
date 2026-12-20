import fs from "node:fs/promises";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

loadEnvConfig(process.cwd());

const qrPath = String.raw`C:\Users\elite\AppData\Roaming\Code\agentSessionData\d6d13c94-6c73-452a-9a4d-e5eb63e03ae1\attachments\e4f77839-e640-4bdc-901a-51d380ae351e\Untitled.png`;

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

async function main() {
  await fs.access(qrPath);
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
  const uploaded = await cloudinary.uploader.upload(qrPath, {
    folder: "teachers-connect/site",
    public_id: "registration-qr",
    overwrite: true,
    resource_type: "image",
    quality: "100",
  });

  const settings = await supabase.from("site_settings").select("content").eq("id", 1).single();
  if (settings.error) throw settings.error;
  const media = settings.data.content.homepageMedia?.beforeInitiatives ?? [];
  if (media.length < 3) throw new Error("Homepage media is incomplete.");
  media[2] = {
    url: uploaded.secure_url,
    publicId: uploaded.public_id,
    alt: "QR code to register for the National Education Conclave 2027",
  };
  const update = await supabase.from("site_settings").update({
    content: {
      ...settings.data.content,
      homepageMedia: {
        ...settings.data.content.homepageMedia,
        beforeInitiatives: media,
      },
    },
  }).eq("id", 1);
  if (update.error) throw update.error;
  console.log(`Registration QR updated: ${uploaded.secure_url}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
