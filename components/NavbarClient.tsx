"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, LogOut, Shield, User as UserIcon } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { TolimorraMark } from "@/components/TolimorraMark";
import { AuthModal } from "@/components/AuthModal";

interface NavbarClientProps {
  userEmail: string | null;
}

export function NavbarClient({ userEmail }: NavbarClientProps) {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const router = useRouter();

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-ash bg-obsidian/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <TolimorraMark className="h-7 w-7" />
            <div className="flex items-baseline gap-2">
              <span className="text-base font-semibold tracking-tight text-chalk">
                Tolimorra
              </span>
              <span className="hidden text-xs text-stone sm:inline">
                Star Hour
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 rounded-full border border-ash bg-basalt px-3 py-1 text-xs text-stone sm:flex">
              <Shield className="h-3.5 w-3.5 text-sage" />
              <span>On-device camera</span>
            </div>

            {userEmail ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-ash bg-basalt px-3 py-1.5 text-xs text-chalk">
                  <UserIcon className="h-3.5 w-3.5 text-sage" />
                  <span className="max-w-[140px] truncate">{userEmail}</span>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="flex items-center gap-1.5 rounded-xl border border-ash bg-basalt px-3 py-1.5 text-xs font-medium text-stone transition-colors hover:border-sage/50 hover:text-chalk disabled:opacity-50"
                  title="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAuthOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-sage px-3.5 py-1.5 text-xs font-medium text-obsidian transition-colors hover:bg-seafoam"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign in</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
}
