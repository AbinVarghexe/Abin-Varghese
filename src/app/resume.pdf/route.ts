/** The PDF is kept on the resume site; it is passed through here so the browser downloads it. */
const SOURCE_URL = "https://resume.abinvarghese.app/resume/Abin_Varghese_Resume.pdf";

export async function GET(): Promise<Response> {
  const upstream = await fetch(SOURCE_URL, { next: { revalidate: 3600 } }).catch(() => null);
  // If the file cannot be fetched, send the visitor to the resume site instead.
  if (!upstream?.ok) return Response.redirect("https://resume.abinvarghese.app", 302);

  return new Response(await upstream.arrayBuffer(), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Abin_Varghese_Resume.pdf"',
    },
  });
}
