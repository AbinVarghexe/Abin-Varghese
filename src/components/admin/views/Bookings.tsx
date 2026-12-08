"use client";

import { useCallback, useEffect, useState } from "react";
import { RiCalendarLine, RiMailLine, RiRefreshLine, RiVideoOnLine } from "@remixicon/react";
import AdminSectionWorkspace, { SettingsGroup, SettingsRow } from "@/components/admin/AdminSectionWorkspace";
import { Button, ButtonLink } from "@/components/base/buttons/button";

interface CalBooking {
  id?: string | number;
  uid?: string;
  title?: string;
  startTime: string;
  videoCallUrl?: string;
  attendees?: Array<{ name?: string; email?: string }>;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<CalBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/cal/bookings", { cache: "no-store" });
      if (!response.ok) throw new Error(`Cal.com request failed with ${response.status}`);
      const data: { bookings?: CalBooking[] } = await response.json();
      setBookings(data.bookings ?? []);
    } catch {
      setError("Bookings could not be loaded. Check the Cal.com key, then try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminSectionWorkspace sectionTitle="Bookings" sectionDescription="Calls booked with you through Cal.com.">
      {error ? <p role="alert" className="rounded-xl bg-background-full p-4 text-body-medium text-text-primary">{error}</p> : null}

      <SettingsGroup
        title="Upcoming calls"
        description={loading ? "Loading…" : error ? undefined : `${bookings.length} booked`}
        action={<Button variant="secondary" size="small" leadingIcon={RiRefreshLine} disabled={loading} onClick={() => void load()}>Refresh</Button>}
      >
        {!loading && bookings.length === 0 ? <p className="py-8 text-center text-body-regular text-text-secondary">No upcoming calls.</p> : null}
        {bookings.map((booking) => {
          const guest = booking.attendees?.[0];
          const when = new Date(booking.startTime).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
          return (
            <SettingsRow
              key={booking.uid ?? booking.id}
              label={booking.title || "Meeting"}
              hint={`${guest?.name || "Guest"} · ${when}`}
              leading={<RiCalendarLine className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />}
            >
              {guest?.email ? <ButtonLink variant="secondary" size="small" leadingIcon={RiMailLine} href={`mailto:${guest.email}`}>Email</ButtonLink> : null}
              {booking.videoCallUrl ? <ButtonLink size="small" leadingIcon={RiVideoOnLine} href={booking.videoCallUrl} target="_blank" rel="noopener noreferrer">Join</ButtonLink> : null}
            </SettingsRow>
          );
        })}
      </SettingsGroup>
    </AdminSectionWorkspace>
  );
}
