"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  return (
    <Button
      variant="ghost"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="w-full flex items-center justify-start gap-3 px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-lg text-sm font-medium transition-all duration-150"
    >
      <LogOut className="h-4 w-4 shrink-0" />
      <span>Keluar (Sign Out)</span>
    </Button>
  );
}
