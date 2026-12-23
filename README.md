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

Signed-in users store books, sessions, and follows in **Netlify Database** on the personal `leggo-app` site. Guests keep using localStorage on this device. After the first successful login, any local library is copied to the database once.

### Enable Netlify Identity (dashboard-only)

Identity has no public enable API. Joey needs to click this once on the personal team:

1. Open [Identity for leggo-app](https://app.netlify.com/projects/leggo-app/identity).
2. Click **Enable Identity**.
3. Under **Registration**, leave it **Open** (or switch to Invite only if you want a closed beta).
4. Optional but recommended: check **autoconfirm** under Emails if you do not want a confirmation email during testing.

Identity does not work under `netlify dev`. Test login on a deploy.

### Google login (Google Cloud client required)

The app already calls `oauthLogin('google')` and shows a Google button only if Identity reports Google as enabled. Joey has to paste a Google OAuth client into Netlify:

1. In Google Cloud Console, create an OAuth 2.0 **Web application** client.
2. Add the authorized redirect URI shown in Netlify Identity → Registration → External providers → Google. It is typically:
   `https://leggo-app.netlify.app/.netlify/identity/callback`
3. Copy the Client ID and Client Secret into that same Netlify Google provider form. Do not put them in this repo.

### Database

`@netlify/database` is installed. The first deploy of this branch provisions the database on Joey's personal team and applies `netlify/database/migrations`. Preview deploys get their own database branch.

`leggo-app` is not Git-connected yet. Connect this GitHub repo under [Project configuration → Build & deploy](https://app.netlify.com/projects/leggo-app/configuration/deploys#continuous-deployment) so PRs and `main` deploy automatically. Until then, production stays on the last CLI deploy.

## Deployment

### Netlify

Site: https://leggo-app.netlify.app (team **Joey Farruggio**, not ContentMassive).

## License

MIT
