'use client';

import { ChangeEvent, useRef, useState } from 'react';
import Link from 'next/link';
import { booksToGoodreadsCsv } from '@/lib/csv-export';
import {
  CsvImportResult,
  isCsvImportError,
  parseLibraryCsv,
  type CsvSource,
} from '@/lib/csv-import';
import { importBooks, getBooks } from '@/lib/store';
import { Book, STATUS_LABELS } from '@/lib/types';
import { useAuth } from '@/lib/auth';

const SOURCE_LABEL: Record<CsvSource, string> = {
  goodreads: 'Goodreads',
  storygraph: 'StoryGraph',
  literal: 'Literal',
  unknown: 'CSV',
};

function errorMessage(kind: 'empty' | 'missing-columns' | 'no-books', missing?: string[]) {
  if (kind === 'empty') return 'That file looks empty.';
  if (kind === 'no-books') return 'No books with a title, author, and shelf in that file.';
  return `Need columns: ${(missing || []).join(', ')}. Export from Goodreads via My Books → Import and export.`;
}

export function CsvImport() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { isAuthenticated } = useAuth();
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsed, setParsed] = useState<CsvImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ added: number; skipped: number } | null>(null);

  const onPick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    setDone(null);
    setParsed(null);
    setError(null);
    if (!file) return;
    setFileName(file.name);

    try {
      const text = await file.text();
      const result = parseLibraryCsv(text);
      if (isCsvImportError(result)) {
        setError(errorMessage(result.kind, result.kind === 'missing-columns' ? result.missing : undefined));
        return;
      }
      setParsed(result);
    } catch {
      setError('Could not read that file.');
    }
  };

  const onImport = async () => {
    if (!parsed || busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await importBooks(parsed.books as Book[]);
      setDone({ added: result.added.length, skipped: result.skipped });
      setParsed(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const onExport = async () => {
    setError(null);
    try {
      const books = await getBooks();
      if (books.length === 0) {
        setError('Nothing to export yet.');
        return;
      }
      const csv = booksToGoodreadsCsv(books);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'reading-library.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Could not export.');
    }
  };

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="font-display text-xl text-ink dark:text-cream">Import</h2>
        <p className="text-sm text-muted leading-relaxed">
          Goodreads CSV from <span className="text-ink dark:text-cream">My Books → Import and export</span>.
          StoryGraph and Literal work when Title, Author, shelf, and Date Read are close enough.
        </p>
        <p className="text-xs text-muted leading-relaxed">
          Exclusive Shelf becomes Want, Reading, Read, or DNF. Date Read sets the finish month and year;
          missing dates land in Undated.
          {isAuthenticated ? ' Saved to your account.' : ' Saved on this phone until you sign in.'}
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv,text/plain,application/vnd.ms-excel"
          className="sr-only"
          onChange={onPick}
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="
            w-full min-h-[7.5rem] px-5 py-6
            rounded-2xl border border-dashed border-[var(--border)]
            bg-[var(--bg-elevated)]
            text-center
            active:scale-[0.99] transition-transform
          "
        >
          <span className="block font-medium text-ink dark:text-cream">Choose a CSV file</span>
          <span className="mt-1 block text-sm text-muted">
            {fileName || 'Opens your files. Goodreads, StoryGraph, or Literal.'}
          </span>
        </button>
      </section>

      {error && <p className="text-sm text-ember">{error}</p>}

      {parsed && (
        <section className="space-y-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] p-5">
          <p className="text-sm text-ink dark:text-cream">
            {SOURCE_LABEL[parsed.source]} · {parsed.books.length}{' '}
            {parsed.books.length === 1 ? 'book' : 'books'}
          </p>
          <button
            type="button"
            onClick={onImport}
            disabled={busy}
            className="w-full py-4 rounded-2xl font-medium bg-ink dark:bg-cream text-cream dark:text-ink disabled:opacity-50"
          >
            {busy ? 'Importing…' : `Import ${parsed.books.length} ${parsed.books.length === 1 ? 'book' : 'books'}`}
          </button>
          <p className="text-sm text-muted leading-relaxed">
            {[
              parsed.counts['want-to-read'] ? `${parsed.counts['want-to-read']} ${STATUS_LABELS['want-to-read']}` : null,
              parsed.counts.reading ? `${parsed.counts.reading} ${STATUS_LABELS.reading}` : null,
              parsed.counts.read ? `${parsed.counts.read} ${STATUS_LABELS.read}` : null,
              parsed.counts.dnf ? `${parsed.counts.dnf} ${STATUS_LABELS.dnf}` : null,
              parsed.dated ? `${parsed.dated} with a month` : null,
              parsed.undated ? `${parsed.undated} Undated` : null,
              parsed.skipped ? `${parsed.skipped} rows skipped` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </section>
      )}

      {done && (
        <section className="space-y-3 rounded-2xl bg-sage/8 p-5">
          <p className="text-sm text-sage">
            Added {done.added}
            {done.skipped > 0 ? ` · ${done.skipped} already in your library` : ''}
          </p>
          <Link href="/library" className="block text-sm font-medium text-sage">
            View library
          </Link>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="font-display text-xl text-ink dark:text-cream">Export</h2>
        <p className="text-sm text-muted leading-relaxed">
          Same Goodreads-style columns: Title, Author, Exclusive Shelf, Date Read.
        </p>
        <button
          type="button"
          onClick={onExport}
          className="w-full py-4 rounded-2xl font-medium bg-[var(--bg-elevated)] border border-[var(--border)] text-ink dark:text-cream"
        >
          Download CSV
        </button>
      </section>
    </div>
  );
}
