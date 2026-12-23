# Reading Tracker

A modern web app to track your reading habits, build streaks, and organize your book library.

## Features

- **Book Tracking** - Add books with title, author, cover image, start/finish dates
- **Visual Gallery** - View your books in a beautiful cover gallery grid
- **Reading Streak** - Track consecutive days of reading activity
- **Status Shelves** - Organize books: Want to Read, Currently Reading, Read, DNF
- **Progress Tracking** - Track page progress for books you're currently reading
- **Dashboard** - See your current streak, stats, and books in progress
- **Dark Mode** - Automatic dark mode support based on system preferences

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Storage**: Netlify Database for signed-in users, localStorage for guests
- **Auth**: Netlify Identity (email + Google once enabled)
- **Deployment**: Netlify (`leggo-app`)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd reading-tracker

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Dashboard
│   ├── library/           # Library gallery
│   ├── add/               # Add book form
│   └── book/[id]/         # Book detail/edit
├── components/            # React components
│   ├── AuthProvider.tsx   # Auth context provider
│   ├── BookCard.tsx       # Book card for gallery
│   ├── BookForm.tsx       # Add/edit book form
│   ├── CurrentlyReading.tsx
│   ├── Navigation.tsx     # Main navigation
│   ├── StatusFilter.tsx   # Filter by book status
│   └── StreakDisplay.tsx  # Reading streak display
└── lib/                   # Utilities and types
    ├── auth.ts            # Auth context (mock user)
    ├── store.ts           # localStorage operations
    └── types.ts           # TypeScript interfaces
```

## Data Model

### Book

```typescript
interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl?: string;
  status: 'want-to-read' | 'reading' | 'read' | 'dnf';
  pageCount?: number;
  currentPage?: number;
  startDate?: string;
  finishDate?: string;
  createdAt: string;
}
```

### Reading Session

```typescript
interface ReadingSession {
  id: string;
  bookId?: string;
  date: string; // YYYY-MM-DD
  pagesRead?: number;
  durationMinutes?: number;
}
```

## Accounts, Identity, and Database

Signed-in users store books, sessions, and follows in **Netlify Database** on the personal `leggo-app` site. Guests keep using localStorage on this device until they sign in.

On Google or email login, the app copies this browser’s local books and sessions into the database **once**, only if that account is empty. If the account already has data, the local dump is not imported. After a successful import (or a skip because the account already has data), localStorage books and sessions are cleared so a later guest on the same browser cannot keep mutating the old cache. Signed-in reads and writes go only to the database.

### Enable Netlify Identity (dashboard-only)

Identity is **enabled** on [leggo-app](https://app.netlify.com/projects/leggo-app/identity) (email/password, open registration, confirmation emails on). Remaining dashboard step is Google:

1. Open [Identity → Registration → External providers](https://app.netlify.com/projects/leggo-app/identity?tab=registration#external-providers).
2. Turn on **Google**.
3. In Google Cloud Console, create an OAuth 2.0 **Web application** client.
4. Add the authorized redirect URI shown in that Netlify form (typically `https://leggo-app.netlify.app/.netlify/identity/callback`).
5. Paste the Client ID and Client Secret into Netlify. Do not put them in this repo.

Optional: check **autoconfirm** under Emails if you do not want a confirmation email during testing.

Identity does not work under `netlify dev`. Test login on a deploy.

### Database

`@netlify/database` is installed. Git continuous deployment is connected to this repo (`main`). The Deploy Preview for this PR provisioned hosted Postgres on Joey's personal team and applied `netlify/database/migrations` (`users`, `books`, `reading_sessions`, `follows`, `follow_invites`) on the preview database branch. Production still runs `main` without that schema until this PR is merged.

## Deployment

### Netlify

Site: https://leggo-app.netlify.app (team **Joey Farruggio**, not ContentMassive).

## License

MIT
