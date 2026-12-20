import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";

loadEnvConfig(process.cwd());

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

async function main() {
  const supabase = createClient(
    required("NEXT_PUBLIC_SUPABASE_URL"),
    required("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false } },
  );
  const result = await supabase.from("posts").select("id,media_gallery").in("id", [
    "national-education-conclave-2027",
    "education-conclave-emerald-gold",
  ]);
  if (result.error) throw result.error;
  const beforeInitiatives = result.data.find((post) => post.id === "national-education-conclave-2027")?.media_gallery ?? [];
  const latestUpdates = result.data.find((post) => post.id === "education-conclave-emerald-gold")?.media_gallery ?? [];
  if (beforeInitiatives.length !== 3 || latestUpdates.length !== 3) {
    throw new Error("Expected three images in each homepage gallery.");
  }

  const settings = await supabase.from("site_settings").select("content").eq("id", 1).single();
  if (settings.error) throw settings.error;
  const update = await supabase.from("site_settings").update({
    content: {
      ...settings.data.content,
      homepageMedia: { beforeInitiatives, latestUpdates },
    },
  }).eq("id", 1);
  if (update.error) throw update.error;

  const deletion = await supabase.from("posts").delete().in("id", [
    "national-education-conclave-2027",
    "education-conclave-emerald-gold",
  ]);
  if (deletion.error) throw deletion.error;
  console.log("Homepage media preserved and duplicate update records removed.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
