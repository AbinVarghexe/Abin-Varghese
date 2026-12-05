"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import "@/styles/admin.css";
import {
  RiCalendarLine,
  RiDashboardLine,
  RiDatabase2Line,
  RiExternalLinkLine,
  RiFileTextLine,
  RiFolderLine,
  RiHomeLine,
  RiLogoutBoxRLine,
  RiMailLine,
  RiMenuLine,
  RiSave3Line,
  RiSparklingLine,
  RiStackLine,
  RiUserSmileLine,
} from "@remixicon/react";
import { useMemo, useState } from "react";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { AdminProvider, useAdmin } from "./AdminContext";
import {
  DashboardSidebar,
  type DashboardNavItem,
} from "@/components/application/dashboard/dashboard-sidebar";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";

const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  { key: "overview", label: "Overview", icon: RiDashboardLine, href: "/admin" },
  { key: "home", label: "Home", icon: RiHomeLine, href: "/admin/home" },
  { key: "about", label: "About", icon: RiUserSmileLine, href: "/admin/about" },
  { key: "projects", label: "Projects", icon: RiFolderLine, href: "/admin/projects" },
  { key: "services", label: "Services", icon: RiStackLine, href: "/admin/services" },
  { key: "contact", label: "Contact", icon: RiMailLine, href: "/admin/contact" },
  { key: "bookings", label: "Bookings", icon: RiCalendarLine, href: "/admin/bookings" },
  { key: "content", label: "Site Copy", icon: RiFileTextLine, href: "/admin/content" },
  { key: "jarvis", label: "Jarvis AI", icon: RiSparklingLine, href: "/admin/jarvis" },
  { key: "import", label: "Import / Export", icon: RiDatabase2Line, href: "/admin/import" },
];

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

  const activeItem = useMemo(() => {
    if (pathname === "/admin") {
      return ADMIN_NAV_ITEMS[0];
    }
    return (
      ADMIN_NAV_ITEMS.find(
        (item) => item.href && item.href !== "/admin" && pathname.startsWith(item.href)
      ) ?? ADMIN_NAV_ITEMS[0]
    );
  }, [pathname]);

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
    return <div className="admin-theme min-h-screen bg-background-full">{children}</div>;
  }

  const displayName =
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Admin";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className="admin-theme flex h-screen w-full overflow-hidden bg-background-full text-text-primary font-sans">
      {/* Desktop BoardUI Sidebar */}
      <div className="hidden lg:flex h-full p-3 pe-0 shrink-0">
        <DashboardSidebar
          items={ADMIN_NAV_ITEMS}
          selected={activeItem.key}
          showThemeToggle
          showFooterActions={false}
        />
      </div>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full p-3">
            <DashboardSidebar
              mobile
              onClose={() => setMobileMenuOpen(false)}
              items={ADMIN_NAV_ITEMS}
              selected={activeItem.key}
              showThemeToggle
              showFooterActions={false}
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="relative min-w-0 flex-1 h-screen overflow-y-auto overflow-x-hidden flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border-default bg-background-primary-default/85 px-4 sm:px-8 backdrop-blur-xl">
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
                  System Admin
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
        <div className="relative flex-1 flex flex-col p-4 sm:p-6 lg:p-8">
          <div className="relative flex-1 flex flex-col">{children}</div>
        </div>
      </main>
    </div>
  );
}
