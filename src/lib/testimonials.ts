/**
 * Words from people Abin has worked with, shown above the contact section.
 * Add only quotes the person actually gave and agreed to have published.
 */
export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  /** Role and organisation, e.g. "Founder, Studio name". */
  role: string;
  /** Brand or company label shown at the top-left of the card. */
  company?: string;
  /** Star rating out of 5 (defaults to 5). */
  rating?: number;
  /** Where the quote can be checked, such as a LinkedIn recommendation. */
  link?: string;
}

export const TESTIMONIALS: readonly Testimonial[] = [];
