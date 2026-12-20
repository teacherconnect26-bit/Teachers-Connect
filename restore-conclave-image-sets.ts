import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

loadEnvConfig(process.cwd());

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

async function resource(publicId: string, alt: string) {
  const asset = await cloudinary.api.resource(publicId, { resource_type: "image" });
  return { url: asset.secure_url, publicId: asset.public_id, alt };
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

  const featuredGallery = await Promise.all([
    resource("teachers-connect/posts/national-conclave-enrollment-qr", "Enroll now for the National Education Conclave 2027"),
    resource("teachers-connect/posts/national-conclave-2027-poster", "National Education Conclave and School Excellence Awards 2027"),
    resource("teachers-connect/posts/national-conclave-zee-news", "Teachers Connect in collaboration with Zee Telugu News"),
  ]);

  const earlierGallery = await Promise.all([
    resource("teachers-connect/posts/conclave-2027-registration", "Register for the National Education Conclave 2027 using the QR code"),
    resource("teachers-connect/posts/conclave-2027-date-venue", "National Education Conclave 2027 date and venue"),
    resource("teachers-connect/posts/conclave-2027-zee-news", "Teachers Connect in collaboration with Zee Telugu News"),
  ]);

  const featured = await supabase.from("posts").upsert({
    id: "national-education-conclave-2027-featured",
    kind: "update",
    title: "National Education Conclave 2027",
    date: "2027-01-10",
    summary: "10 January 2027 · Venue to be announced.",
    body: "National Education Conclave & School Excellence Awards 2027.",
    image_url: featuredGallery[0].url,
    image_public_id: featuredGallery[0].publicId,
    image_alt: featuredGallery[0].alt,
    media_gallery: featuredGallery,
    video_url: "",
    video_public_id: "",
    link_label: "",
    link_url: "",
    published: true,
    sort_order: 0,
  }, { onConflict: "id" });
  if (featured.error) throw featured.error;

  const earlier = await supabase.from("posts").update({
    image_url: earlierGallery[0].url,
    image_public_id: earlierGallery[0].publicId,
    image_alt: earlierGallery[0].alt,
    media_gallery: earlierGallery,
  }).eq("id", "national-education-conclave-2027");
  if (earlier.error) throw earlier.error;

  const earlierOrder = await supabase.from("posts").update({ sort_order: 1 }).eq("id", "national-education-conclave-2027");
  if (earlierOrder.error) throw earlierOrder.error;
  const guruOrder = await supabase.from("posts").update({ sort_order: 2 }).eq("id", "guru-vandanam-2026");
  if (guruOrder.error) throw guruOrder.error;
  console.log("Both image sets restored and ordered before Guru Vandanam.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
