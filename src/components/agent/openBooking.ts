const BOOKING_LINK = "abinvarghese";

/** Opens Abin's calendar over the page, or in a new tab if the widget can't load. */
export async function openBooking(): Promise<void> {
  try {
    const { getCalApi } = await import("@calcom/embed-react");
    const cal = await getCalApi();
    cal("modal", { calLink: BOOKING_LINK });
  } catch {
    window.open(`https://cal.com/${BOOKING_LINK}`, "_blank", "noopener,noreferrer");
  }
}
