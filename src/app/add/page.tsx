'use client';

import { useState, FormEvent, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BookStatus } from '@/lib/types';
import { saveBook } from '@/lib/store';

export default function AddBook() {
  const router = useRouter();
  const titleRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [status, setStatus] = useState<BookStatus>('want-to-read');
  const [pageCount, setPageCount] = useState('');
  const [saving, setSaving] = useState(false);
  const [showOptional, setShowOptional] = useState(false);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || saving) return;
    
    setSaving(true);
    
    const today = new Date().toISOString().split('T')[0];
    saveBook({
      title: title.trim(),
      author: author.trim(),
      coverUrl: coverUrl.trim() || undefined,
      status,
      pageCount: pageCount ? parseInt(pageCount) : undefined,
      currentPage: status === 'reading' ? 0 : undefined,
      startDate: status === 'reading' ? today : undefined,
    });

    router.push('/library');
  };

  const isValid = title.trim() && author.trim();

  return (
    <div className="px-6 pt-14 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between opacity-0 animate-fade-up">
        <h1 className="font-display text-3xl text-ink dark:text-cream">
          Add book
        </h1>
        <Link
          href="/library"
          className="
            p-2.5 -mr-2.5 rounded-full
            text-muted hover:text-ink dark:hover:text-cream
            hover:bg-parchment/60 dark:hover:bg-white/5
            transition-all duration-200
          "
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-7">
        {/* Main Fields */}
        <div className="space-y-4 opacity-0 animate-fade-up stagger-1">
          <div className="relative">
            <input
              ref={titleRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="
                w-full px-5 py-4 
                bg-[var(--bg-elevated)] 
                border border-[var(--border)]
                rounded-xl
                text-ink dark:text-cream text-[15px]
                placeholder:text-muted/60
                focus:outline-none focus:border-sage/40 focus:ring-4 focus:ring-sage/5
                transition-all duration-200
              "
            />
          </div>
          
          <div className="relative">
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Author"
              className="
                w-full px-5 py-4 
                bg-[var(--bg-elevated)] 
                border border-[var(--border)]
                rounded-xl
                text-ink dark:text-cream text-[15px]
                placeholder:text-muted/60
                focus:outline-none focus:border-sage/40 focus:ring-4 focus:ring-sage/5
                transition-all duration-200
              "
            />
          </div>
        </div>

        {/* Status */}
        <div className="space-y-3 opacity-0 animate-fade-up stagger-2">
          <label className="text-xs font-medium tracking-widest uppercase text-muted">
            Status
          </label>
          <div className="grid grid-cols-2 gap-3">
            {(['want-to-read', 'reading'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`
                  relative py-4 rounded-xl text-sm font-medium
                  transition-all duration-300 ease-out
                  ${status === s
                    ? 'bg-ink dark:bg-cream text-cream dark:text-ink shadow-elevated'
                    : 'bg-parchment/60 dark:bg-white/5 text-muted hover:text-ink dark:hover:text-cream'
                  }
                `}
              >
                {s === 'want-to-read' ? 'Want to read' : 'Reading now'}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Fields Toggle */}
        <div className="opacity-0 animate-fade-up stagger-3">
          <button
            type="button"
            onClick={() => setShowOptional(!showOptional)}
            className="flex items-center gap-2 text-sm text-muted hover:text-ink dark:hover:text-cream transition-colors"
          >
            <svg 
              className={`w-4 h-4 transition-transform duration-200 ${showOptional ? 'rotate-90' : ''}`} 
              fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
            More details
          </button>
          
          <div className={`
            overflow-hidden transition-all duration-300 ease-out
            ${showOptional ? 'max-h-40 opacity-100 mt-4' : 'max-h-0 opacity-0'}
          `}>
            <div className="space-y-3">
              <input
                type="number"
                value={pageCount}
                onChange={(e) => setPageCount(e.target.value)}
                placeholder="Page count"
                min="1"
                className="
                  w-full px-5 py-4 
                  bg-[var(--bg-elevated)] 
                  border border-[var(--border)]
                  rounded-xl
                  text-ink dark:text-cream text-[15px]
                  placeholder:text-muted/60
                  focus:outline-none focus:border-sage/40 focus:ring-4 focus:ring-sage/5
                  transition-all duration-200
                "
              />
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="Cover image URL"
                className="
                  w-full px-5 py-4 
                  bg-[var(--bg-elevated)] 
                  border border-[var(--border)]
                  rounded-xl
                  text-ink dark:text-cream text-[15px]
                  placeholder:text-muted/60
                  focus:outline-none focus:border-sage/40 focus:ring-4 focus:ring-sage/5
                  transition-all duration-200
                "
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!isValid || saving}
          className={`
            w-full py-5 rounded-2xl
            font-medium text-[15px] tracking-tight
            transition-all duration-300 ease-out
            ${isValid && !saving
              ? 'bg-ink dark:bg-cream text-cream dark:text-ink shadow-elevated hover:shadow-glow-sage active:scale-[0.98]'
              : 'bg-parchment dark:bg-white/10 text-muted cursor-not-allowed'
            }
            opacity-0 animate-fade-up
          `}
          style={{ animationDelay: '0.4s' }}
        >
          {saving ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Adding...
            </span>
          ) : (
            'Add to library'
          )}
        </button>
      </form>
    </div>
  );
}
