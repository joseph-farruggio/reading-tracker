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
- **Storage**: localStorage (ready for Supabase integration)
- **Deployment**: Ready for Netlify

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

## Future Enhancements

- [ ] Google Auth integration
- [ ] Supabase backend for cloud storage
- [ ] Book search API integration
- [ ] Reading goals and challenges
- [ ] Book notes and reviews
- [ ] Export/import library data
- [ ] Social features (reading lists, friends)

## Deployment

### Netlify

1. Push your code to a Git repository
2. Connect your repository to Netlify
3. Set build command: `npm run build`
4. Set publish directory: `.next`
5. Deploy!

## License

MIT
