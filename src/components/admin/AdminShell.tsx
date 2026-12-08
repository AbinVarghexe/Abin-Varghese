"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import {
  RiAddLine,
  RiExternalLinkLine,
  RiLogoutBoxRLine,
  RiMenuLine,
  RiSave3Line,
} from "@remixicon/react";
import { useState } from "react";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { AdminProvider, useAdmin } from "./AdminContext";
import AdminSearch from "./AdminSearch";
import AdminSidebar, { ADMIN_NAV_ITEMS, ADMIN_OVERVIEW } from "./AdminSidebar";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";

export default function AdminShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user?: SupabaseUser;
}) {
  return (
    <AdminProvider>
      <AdminShellContent user={user}>{children}</AdminShellContent>
    </AdminProvider>
  );
}

function AdminShellContent({
  children,
  user,
}: {
  children: React.ReactNode;
  user?: SupabaseUser;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { saveAction, isSaving, statusText } = useAdmin();

  const activeItem =
    ADMIN_NAV_ITEMS.find((item) => item !== ADMIN_OVERVIEW && pathname.startsWith(item.href)) ?? ADMIN_OVERVIEW;

  const handleSignOut = async () => {
    try {
      setIsLoggingOut(true);
      const supabase = createClient();
      await supabase.auth.signOut();
      window.location.href = "/admin/login";
    } catch (error) {
      console.error("Sign out error:", error);
      window.location.href = "/admin/login";
    }
  };

  if (pathname.startsWith("/admin/login")) {
    return <div className="admin-theme min-h-screen">{children}</div>;
  }

  const displayName =
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Admin";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className="admin-theme flex h-screen w-full flex-col overflow-hidden bg-background-full font-sans text-text-primary">
      <header className="flex h-[72px] shrink-0 items-center gap-2 px-3 sm:px-5">
        <Button
          variant="secondary"
          iconOnly
          leadingIcon={RiMenuLine}
          aria-label="Open navigation menu"
          className="lg:hidden"
          onClick={() => setMobileMenuOpen(true)}
        />
        <Link href="/admin" aria-label="Admin dashboard" className="hidden size-9 shrink-0 items-center justify-center rounded-2lg bg-background-primary-default shadow-xs sm:flex">
          <Image src="/Logo.svg" alt="" width={22} height={20} className="h-5 w-auto" />
        </Link>
        <AdminSearch />
        <Link
          href="/admin/projects"
          className="hidden h-9 items-center gap-1.5 rounded-2lg px-3 text-body-medium text-text-primary hover:bg-background-secondary-hover focus-visible:outline-2 focus-visible:outline-accent-500 md:flex"
        >
          <RiAddLine className="size-5" aria-hidden />
          Add project
        </Link>

        <div className="ms-auto flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-9 items-center gap-1.5 rounded-2lg px-3 text-body-medium text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary sm:flex"
          >
            View site
            <RiExternalLinkLine className="size-4" aria-hidden />
          </Link>
          {saveAction && (
            <Button variant="primary" leadingIcon={RiSave3Line} disabled={isSaving} onClick={() => void saveAction()}>
              {isSaving ? statusText : "Save"}
            </Button>
          )}
          <Avatar size="md" color="blue" src={user?.user_metadata?.avatar_url} alt={displayName} initials={initials} />
          <Button variant="ghost" iconOnly leadingIcon={RiLogoutBoxRLine} aria-label="Sign out" title="Sign out" disabled={isLoggingOut} onClick={handleSignOut} />
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" aria-hidden onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 h-full">
            <AdminSidebar activeHref={activeItem.href} onClose={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        <div className="hidden shrink-0 ps-3 lg:flex">
          <AdminSidebar activeHref={activeItem.href} />
        </div>

        <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden rounded-t-3xl border border-border-default bg-background-primary-default lg:rounded-tr-none">
          <div className="w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
