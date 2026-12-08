"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalHeader, ModalTrigger } from "@/components/base/modal/modal";
import { SearchField } from "@/components/base/search-field/search-field";

/** Icon names published by https://skillicons.dev */
const SKILL_ICONS = (
  "ae ai androidstudio angular apple appwrite arduino astro aws azure bash blender bootstrap bun c cs cpp cloudflare " +
  "cmake codepen css dart deno devto discord django docker dotnet electron express fastapi figma firebase flask flutter " +
  "gcp git github githubactions gitlab gmail go gradle graphql gsap heroku html idea instagram java js jenkins jest " +
  "jquery kafka kotlin kubernetes laravel linkedin linux lua md materialui matlab mongodb mysql neovim nestjs netlify " +
  "nextjs nginx nodejs notion npm nuxtjs obsidian opencv ps php planetscale pnpm postgres postman powershell pr prisma " +
  "py pytorch r raspberrypi react redis redux regex rocket ruby rust sass sklearn spring sqlite stackoverflow supabase " +
  "svelte svg swift tailwind tauri tensorflow threejs twitter ts unity unreal vercel vim visualstudio vite vitest " +
  "vscode vue webpack windows wordpress xd yarn"
).split(" ");

export const skillIconUrl = (name: string) => `https://skillicons.dev/icons?i=${name}`;

/** Picks a tool icon from skillicons.dev. */
export default function SkillIconPicker({ onPick }: { onPick: (url: string) => void }) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const matches = SKILL_ICONS.filter((name) => name.includes(term));

  return (
    <ModalTrigger onOpenChange={() => setQuery("")}>
      <Button type="button" variant="secondary" className="shrink-0">Icons</Button>
      <Modal>
        {({ close }) => (
          <>
            <ModalHeader title="Choose an icon" />
            <ModalBody>
              <SearchField aria-label="Search icons" placeholder="react, figma, py…" value={query} onChange={setQuery} autoFocus />
              <ul className="mt-3 grid max-h-80 grid-cols-6 gap-2 overflow-y-auto">
                {matches.map((name) => (
                  <li key={name}>
                    <button
                      type="button"
                      title={name}
                      aria-label={name}
                      onClick={() => { onPick(skillIconUrl(name)); close(); }}
                      className="flex w-full justify-center rounded-xl p-1.5 hover:bg-background-secondary-hover focus-visible:outline-2 focus-visible:outline-accent-500"
                    >
                      {/* Remote SVGs, shown at a fixed size. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={skillIconUrl(name)} alt="" width={36} height={36} loading="lazy" />
                    </button>
                  </li>
                ))}
              </ul>
              {matches.length === 0 ? <p className="py-6 text-center text-body-regular text-text-secondary">No icon by that name. Upload your own instead.</p> : null}
            </ModalBody>
          </>
        )}
      </Modal>
    </ModalTrigger>
  );
}
