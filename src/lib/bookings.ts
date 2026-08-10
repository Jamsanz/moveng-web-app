import type { Booking, PaginationMeta } from "@/types";

export interface BookingsPage {
  data: Booking[];
  meta?: Partial<PaginationMeta>;
}

export function flattenBookingPages(pages: BookingsPage[] = []): Booking[] {
  return pages.flatMap((page) => (Array.isArray(page.data) ? page.data : []));
}

export function getNextBookingsPageParam(lastPage: BookingsPage): number | undefined {
  if (!lastPage.meta?.hasNextPage) return undefined;
  return (lastPage.meta.page ?? 0) + 1;
}
