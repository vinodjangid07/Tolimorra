import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { NavbarClient } from "@/components/NavbarClient";

export async function Navbar() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return <NavbarClient userEmail={user?.email ?? null} />;
}
