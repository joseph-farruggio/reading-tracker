export interface Person {
  id: string;
  name: string;
  /** Shown in the people strip when there is no photo. */
  initial: string;
  avatarUrl?: string;
  /** True when you follow them and they do not follow back. */
  watching?: boolean;
}

/**
 * A book as it appears on a followed person's page.
 * Status is only reading / read / dnf — want-to-read stays off this surface.
 * Progress (pages, chapters) is never part of this shape.
 */
export type SocialBookStatus = 'reading' | 'read' | 'dnf';

export interface SocialBook {
  id: string;
  title: string;
  author: string;
  coverUrl?: string;
  /** Used for bookshelf pills only (Fiction, Memoir, etc.). */
  genre?: string;
  status: SocialBookStatus;
  /** YYYY-MM-DD, shown to visitors when the owner shares it. */
  startDate?: string;
  /** YYYY-MM-DD, shown to visitors when the owner shares it. */
  finishDate?: string | null;
  /** 1–12. Null/missing with no finishDate means Undated. */
  finishMonth?: number | null;
  finishYear?: number | null;
  /** ISO datetime of their last log. Used to infer live-tonight warmth. */
  lastLoggedAt?: string;
  /** Optional one-liner left on finish. */
  reaction?: string;
}

export interface PersonLibrary {
  person: Person;
  books: SocialBook[];
}
