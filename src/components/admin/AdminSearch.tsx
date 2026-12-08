"use client";

import Link from "next/link";
import { useState } from "react";
import { RiSearchLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalHeader, ModalTrigger } from "@/components/base/modal/modal";
import { SearchField } from "@/components/base/search-field/search-field";
import { ADMIN_NAV_ITEMS } from "./AdminSidebar";

/** Jumps to an editor by its name or by what it changes. */
export default function AdminSearch() {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const matches = ADMIN_NAV_ITEMS.filter((item) => `${item.label} ${item.description}`.toLowerCase().includes(term));

  return (
    <ModalTrigger onOpenChange={() => setQuery("")}>
      <Button variant="secondary" leadingIcon={RiSearchLine} aria-label="Search the admin">
        <span className="hidden sm:inline">Search</span>
      </Button>
      <Modal>
        {({ close }) => (
          <>
            <ModalHeader title="Search" />
            <ModalBody>
              <SearchField aria-label="Search the admin" placeholder="Page or setting" value={query} onChange={setQuery} autoFocus />
              <ul className="mt-3 flex flex-col gap-1">
                {matches.map(({ label, href, description, icon: Icon }) => (
                  <li key={href}>
                    <Link href={href} onClick={close} className="flex items-center gap-3 rounded-xl p-2 hover:bg-background-secondary-hover focus-visible:outline-2 focus-visible:outline-accent-500">
                      <Icon className="size-[18px] shrink-0 text-foreground-icon-secondary" aria-hidden />
                      <span className="min-w-0">
                        <span className="block text-body-semibold text-text-primary">{label}</span>
                        <span className="block truncate text-caption-1-regular text-text-secondary">{description}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {matches.length === 0 ? <p className="py-6 text-center text-body-regular text-text-secondary">Nothing matches.</p> : null}
            </ModalBody>
          </>
        )}
      </Modal>
    </ModalTrigger>
  );
}
