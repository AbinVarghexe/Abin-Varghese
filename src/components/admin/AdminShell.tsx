"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import {
  RiExternalLinkLine,
  RiLogoutBoxRLine,
  RiMenuLine,
  RiSave3Line,
} from "@remixicon/react";
import { useState } from "react";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { AdminProvider, useAdmin } from "./AdminContext";
import AdminSidebar, { ADMIN_NAV_ITEMS, ADMIN_OVERVIEW } from "./AdminSidebar";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";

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
    <div className="admin-theme flex h-screen w-full overflow-hidden bg-background-full text-text-primary font-sans">
      <div className="hidden h-full shrink-0 p-3 pe-0 lg:flex">
        <AdminSidebar activeHref={activeItem.href} />
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" aria-hidden onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 h-full p-3">
            <AdminSidebar activeHref={activeItem.href} onClose={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="relative min-w-0 flex-1 h-screen overflow-y-auto overflow-x-hidden flex flex-col">
        {/* Top Header */}
        <header className="sticky top-3 z-20 mx-3 mt-3 flex h-16 shrink-0 items-center justify-between gap-4 rounded-full border border-border-default bg-background-primary-default/85 px-3 sm:px-5 backdrop-blur-xl">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="secondary"
              size="small"
              iconOnly
              leadingIcon={RiMenuLine}
              aria-label="Open navigation menu"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(true)}
            />
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-title-3-semibold text-text-primary truncate">
                {activeItem.label}
              </span>
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className={cx(
                  "hidden sm:inline-flex items-center gap-1 rounded-md px-2 py-1 text-caption-1-medium",
                  "text-text-secondary hover:text-text-primary hover:bg-background-secondary-hover transition-colors"
                )}
              >
                <span>View Site</span>
                <RiExternalLinkLine className="size-3.5" aria-hidden />
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {saveAction && (
              <div className="flex items-center gap-2.5">
                <Chip
                  variant="caption"
                  color={isSaving ? "blue" : "lime"}
                  className="hidden sm:inline-flex"
                >
                  {statusText}
                </Chip>
                <Button
                  variant="primary"
                  size="medium"
                  leadingIcon={RiSave3Line}
                  disabled={isSaving}
                  onClick={() => void saveAction()}
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            )}

            <div className="h-5 w-px bg-separator-border hidden sm:block" />

            <div className="flex items-center gap-2.5">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-body-medium text-text-primary leading-tight">
                  {displayName}
                </span>
                <span className="text-caption-1-regular text-text-tertiary">
                  Site owner
                </span>
              </div>
              <Avatar
                size="md"
                color="blue"
                src={user?.user_metadata?.avatar_url}
                alt={displayName}
                initials={initials}
              />
              <Button
                variant="ghost"
                size="small"
                iconOnly
                leadingIcon={RiLogoutBoxRLine}
                aria-label="Sign out"
                title="Sign out"
                disabled={isLoggingOut}
                onClick={handleSignOut}
              />
            </div>
          </div>
        </header>

        {/* Page Body */}
        <div className="relative flex-1 flex flex-col p-3">
          {activeItem.guidelines ? (
            <details key={activeItem.href} className="mb-3 shrink-0 rounded-3xl border border-border-default bg-background-primary-default px-5">
              <summary className="flex min-h-12 cursor-pointer items-center text-body-semibold text-text-primary focus-visible:outline-2 focus-visible:outline-accent-500">
                Guidelines: {activeItem.description}
              </summary>
              <ul className="list-disc space-y-1 pb-4 ps-5 text-body-medium text-text-secondary">
                {activeItem.guidelines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </details>
          ) : null}
          <div className="relative flex-1 flex flex-col">{children}</div>
        </div>
      </main>
    </div>
  );
}
