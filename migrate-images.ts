import fs from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

const htmlPath = process.argv[2] || String.raw`C:\Users\elite\Downloads\Teachers_Connect_Website 11.html`;

loadEnvConfig(process.cwd());

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

async function main() {
  const html = await fs.readFile(path.resolve(htmlPath), "utf8");
  const assets = Object.fromEntries(
    [...html.matchAll(/(\w+):\s*\{\s*src:\s*"data:image\/webp;base64,([^"]+)"/g)].map((match) => [match[1], match[2]]),
  );
  for (const name of ["conclave", "hiring", "learning"]) {
    if (!assets[name]) throw new Error(`Could not find the ${name} embedded WebP image.`);
  }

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

  const uploaded: Record<string, { url: string; publicId: string }> = {};
  for (const [name, base64] of Object.entries(assets)) {
    if (!["conclave", "hiring", "learning"].includes(name)) continue;
    const result = await cloudinary.uploader.upload(`data:image/webp;base64,${base64}`, {
      folder: "teachers-connect/site",
      public_id: name,
      overwrite: true,
      resource_type: "image",
    });
    uploaded[name] = { url: result.secure_url, publicId: result.public_id };
    console.log(`Uploaded ${name}: ${result.secure_url}`);
  }

  const settingsResponse = await supabase.from("site_settings").select("content").eq("id", 1).single();
  if (settingsResponse.error) throw settingsResponse.error;
  const settings = {
    ...settingsResponse.data.content,
    heroImageUrl: uploaded.conclave.url,
    heroImagePublicId: uploaded.conclave.publicId,
  };
  const settingsUpdate = await supabase.from("site_settings").update({ content: settings }).eq("id", 1);
  if (settingsUpdate.error) throw settingsUpdate.error;

  const eventUpdate = await supabase.from("event").update({
    hero_image_url: uploaded.conclave.url,
    hero_image_public_id: uploaded.conclave.publicId,
  }).eq("id", 1);
  if (eventUpdate.error) throw eventUpdate.error;

  for (const [id, image] of [
    ["teacher-recruitment", uploaded.hiring],
    ["teacher-development", uploaded.learning],
    ["education-conclave-planning", uploaded.conclave],
  ] as const) {
    const postUpdate = await supabase.from("posts").update({
      image_url: image.url,
      image_public_id: image.publicId,
    }).eq("id", id);
    if (postUpdate.error) throw postUpdate.error;
  }
  console.log("Database image URLs updated.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
