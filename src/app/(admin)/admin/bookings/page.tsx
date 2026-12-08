"use client";

import { useCallback, useEffect, useState } from "react";
import { RiMailLine, RiRefreshLine, RiTimeLine, RiVideoOnLine } from "@remixicon/react";
import { FcCalendar } from "react-icons/fc";
import AdminSectionWorkspace from "@/components/admin/AdminSectionWorkspace";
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
      <div className="flex items-center justify-between gap-3">
        <p className="text-body-medium text-text-secondary">{loading ? "Loading…" : error ? "" : `${bookings.length} upcoming`}</p>
        <Button variant="secondary" leadingIcon={RiRefreshLine} disabled={loading} onClick={() => void load()}>
          Refresh
        </Button>
      </div>

      {error ? <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-body-medium text-red-700">{error}</p> : null}

      {!loading && !error && bookings.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border-default py-16 text-center text-body-regular text-text-secondary">No upcoming calls.</p>
      ) : null}

      <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {bookings.map((booking) => {
          const start = new Date(booking.startTime);
          const guest = booking.attendees?.[0];
          return (
            <li key={booking.uid ?? booking.id} className="flex flex-col rounded-2xl border border-border-default p-[18px]">
              <span className="flex size-[52px] items-center justify-center rounded-full bg-background-full">
                <FcCalendar className="size-8" aria-hidden />
              </span>
              <h2 className="mt-4 text-body-semibold text-text-primary">{booking.title || "Meeting"}</h2>
              <p className="mt-1 text-body-regular text-text-secondary">{guest?.name || "Guest"}</p>
              <p className="mt-3 flex items-center gap-1.5 text-caption-1-regular text-text-tertiary">
                <RiTimeLine className="size-3.5" aria-hidden />
                {start.toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
              </p>
              <div className="mt-4 flex gap-2">
                {guest?.email ? (
                  <ButtonLink variant="secondary" size="small" leadingIcon={RiMailLine} href={`mailto:${guest.email}`}>
                    Email
                  </ButtonLink>
                ) : null}
                {booking.videoCallUrl ? (
                  <ButtonLink size="small" leadingIcon={RiVideoOnLine} href={booking.videoCallUrl} target="_blank" rel="noopener noreferrer">
                    Join
                  </ButtonLink>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </AdminSectionWorkspace>
  );
}
