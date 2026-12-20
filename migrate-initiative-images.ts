import fs from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

loadEnvConfig(process.cwd());

const attachmentRoot = String.raw`C:\Users\elite\AppData\Roaming\Code\agentSessionData\d6d13c94-6c73-452a-9a4d-e5eb63e03ae1\attachments`;

const images = [
  {
    postId: "teacher-recruitment",
    publicId: "teacher-recruitment-portal",
    folder: "bdeac0ae-85fc-4802-8474-72657458c546",
    filename: "Collaborative Teaching Careers in India-1.png",
    alt: "Teachers collaborating on a laptop while exploring teaching careers",
  },
  {
    postId: "teacher-development",
    publicId: "teacher-development-workshop",
    folder: "0ed3f34d-b18e-42e9-a487-acc515ebdcdb",
    filename: "Collaborative Teacher Training Workshop-2.png",
    alt: "Teacher leading a collaborative professional development workshop",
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

  for (const image of images) {
    const filePath = path.join(attachmentRoot, image.folder, image.filename);
    await fs.access(filePath);
    const uploaded = await cloudinary.uploader.upload(filePath, {
      folder: "teachers-connect/posts",
      public_id: image.publicId,
      overwrite: true,
      resource_type: "image",
    });
    const result = await supabase.from("posts").update({
      image_url: uploaded.secure_url,
      image_public_id: uploaded.public_id,
      image_alt: image.alt,
    }).eq("id", image.postId);
    if (result.error) throw result.error;
    console.log(`Updated ${image.postId}: ${uploaded.secure_url}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
