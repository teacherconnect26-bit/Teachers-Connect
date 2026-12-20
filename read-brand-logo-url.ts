import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";

loadEnvConfig(process.cwd());
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } },
);

async function main() {
  const { data, error } = await supabase.from("site_settings")
    .select("content")
    .eq("id", 1)
    .single();
  if (error) throw error;
  console.log(data.content.brandLogoUrl);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
