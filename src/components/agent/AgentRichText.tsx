import Link from "next/link";
import { parseRichText, type RichTextPart } from "@/lib/agent/rich-text";
import { useJarvisStore } from "@/store/useJarvisStore";

const linkClass =
  "break-words font-medium text-[#0020d7] underline decoration-[#0020d7]/40 underline-offset-2 transition-colors hover:decoration-[#0020d7] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0020d7]";

function Part({ part }: { part: RichTextPart }) {
  const closeJarvis = useJarvisStore((state) => state.closeJarvis);
  if (part.href?.startsWith("/")) {
    return <Link href={part.href} onClick={closeJarvis} className={linkClass}>{part.text}</Link>;
  }
  if (part.href) {
    const isWeb = !part.href.startsWith("mailto:");
    return <a href={part.href} className={linkClass} {...(isWeb ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{part.text}</a>;
  }
  return part.isBold ? <strong className="font-semibold text-[#0020d7]">{part.text}</strong> : <>{part.text}</>;
}

/** An agent reply with its bold words and links; everything else stays plain text. */
export default function AgentRichText({ text }: { text: string }) {
  return parseRichText(text).map((part, i) => <Part key={i} part={part} />);
}
