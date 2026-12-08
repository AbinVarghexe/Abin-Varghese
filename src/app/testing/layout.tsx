import type { Metadata } from "next";

/** Internal playground routes: keep them out of search results. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function TestingLayout({ children }: { children: React.ReactNode }): React.ReactNode {
  return children;
}
