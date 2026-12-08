"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import {
  RiArrowRightSLine,
  RiExternalLinkLine,
  RiLogoutBoxRLine,
  RiMenuLine,
  RiSave3Line,
  RiSideBarLine,
} from "@remixicon/react";
import { useState } from "react";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { AdminProvider, useAdmin } from "./AdminContext";
import AdminSidebar from "./AdminSidebar";
import { ADMIN_TABS } from "./tabs";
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
  const [collapsed, setCollapsed] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { saveAction, isSaving, statusText } = useAdmin();

  const activeTab = pathname.split("/")[2] ?? "home";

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

  const tab = ADMIN_TABS.find((item) => item.id === activeTab);
  const slug = pathname.split("/").slice(3).join("/");
  const page = tab?.pages.find((item) => item.slug === slug) ?? tab?.pages[0];

  const account = (
    <div className="flex items-center gap-2 rounded-xl bg-background-primary-default p-2 shadow-xs">
      <Avatar size="md" color="blue" src={user?.user_metadata?.avatar_url} alt={displayName} initials={initials} />
      <span className="min-w-0 flex-1 truncate text-body-medium text-text-primary">{displayName}</span>
      <Button variant="ghost" iconOnly leadingIcon={RiLogoutBoxRLine} aria-label="Sign out" title="Sign out" disabled={isLoggingOut} onClick={handleSignOut} />
    </div>
  );

  return (
    <div className="admin-theme relative flex h-dvh w-full overflow-hidden !bg-background-primary-default font-sans text-text-primary">
      {collapsed ? null : (
        <div className="hidden shrink-0 p-2 pe-0 lg:flex">
          <AdminSidebar activeTab={activeTab} footer={account} onCollapse={() => setCollapsed(true)} />
        </div>
      )}

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" aria-hidden onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 h-full">
            <AdminSidebar activeTab={activeTab} footer={account} onClose={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col bg-background-primary-default">
        <header className="flex h-14 shrink-0 items-center gap-2 px-3 sm:px-6">
          <Button variant="secondary" iconOnly leadingIcon={RiMenuLine} aria-label="Open navigation menu" className="lg:hidden" onClick={() => setMobileMenuOpen(true)} />
          {collapsed ? <Button variant="ghost" iconOnly leadingIcon={RiSideBarLine} aria-label="Show sidebar" className="hidden lg:inline-flex" onClick={() => setCollapsed(false)} /> : null}
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-caption-1-medium text-text-secondary">
            <Link href="/admin/home" className="hidden items-center gap-1.5 hover:text-text-primary sm:flex">
              <span className="flex size-4 items-center justify-center rounded-full bg-accent-500">
                <Image src="/Logo.svg" alt="" width={10} height={9} className="h-2 w-auto brightness-0 invert" />
              </span>
              Abin Studio
            </Link>
            <RiArrowRightSLine className="hidden size-3.5 sm:block" aria-hidden />
            {tab ? (
              <Link href={`/admin/${tab.id}`} className="flex items-center gap-1.5 hover:text-text-primary">
                <tab.icon className="size-3.5" aria-hidden />
                {tab.label}
              </Link>
            ) : null}
            <RiArrowRightSLine className="size-3.5" aria-hidden />
            {page ? (
              <span className="flex min-w-0 items-center gap-1.5 text-text-primary">
                <page.icon className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{page.label}</span>
              </span>
            ) : null}
          </nav>
          <div className="ms-auto flex shrink-0 items-center gap-2">
            <Link href="/" target="_blank" rel="noopener noreferrer" aria-label="View site" className="flex h-9 items-center gap-1.5 rounded-2lg px-3 text-body-medium text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary">
              <span className="hidden sm:inline">View site</span>
              <RiExternalLinkLine className="size-4" aria-hidden />
            </Link>
            {saveAction && (
              <Button variant="primary" leadingIcon={RiSave3Line} disabled={isSaving} onClick={() => void saveAction()}>
                {isSaving ? statusText : "Save"}
              </Button>
            )}
          </div>
        </header>

        <main className="relative min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="w-full px-4 py-2 sm:px-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
