"use client";

import { useParams } from "next/navigation";
import SectionEditor from "@/components/admin/SectionEditor";

export default function AdminPageSection() {
  const { section } = useParams<{ section: string }>();
  // The key gives each section its own state.
  return <SectionEditor key={section} id={section} />;
}
