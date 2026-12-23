import { liveTonightWindow } from './rooms';
import { PersonLibrary, SocialBook } from './types';

function cover(isbn: string): string {
  return `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`;
}

function coverId(id: number): string {
  return `https://covers.openlibrary.org/b/id/${id}-L.jpg`;
}

function isoDate(daysAgo: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isoDateTime(daysAgo: number, hour: number, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

/** If it is evening, this is a log from tonight. Otherwise last night (already expired). */
function maybeTonightLog(): string {
  const now = new Date();
  const { start, end } = liveTonightWindow(now);
  if (now >= start && now < end) {
    const logged = new Date(now.getTime() - 41 * 60 * 1000);
    return (logged < start ? new Date(start.getTime() + 25 * 60 * 1000) : logged).toISOString();
  }
  const last = new Date(now);
  if (now.getHours() >= 4) {
    last.setDate(last.getDate() - 1);
  }
  last.setHours(21, 12, 0, 0);
  return last.toISOString();
}

function book(partial: SocialBook): SocialBook {
  return partial;
}

/**
 * Seeded friends so People is visitable before accounts exist.
 * Swap this module for a follows API later — PersonLibrary stays the contract.
 */
let demoLibraries: PersonLibrary[] | null = null;

export function getDemoLibraries(): PersonLibrary[] {
  if (!demoLibraries) {
    demoLibraries = buildDemoLibraries();
  }
  return demoLibraries;
}

function buildDemoLibraries(): PersonLibrary[] {
  return [
    {
      person: { id: 'maya', name: 'Maya', initial: 'M' },
      books: [
        book({
          id: 'maya-piranesi',
          title: 'Piranesi',
          author: 'Susanna Clarke',
          coverUrl: cover('9781635575637'),
          genre: 'Fantasy',
          status: 'reading',
          startDate: isoDate(19),
          lastLoggedAt: maybeTonightLog(),
        }),
        book({
          id: 'maya-night-circus',
          title: 'The Night Circus',
          author: 'Erin Morgenstern',
          coverUrl: cover('9780307744432'),
          genre: 'Fantasy',
          status: 'reading',
          startDate: isoDate(40),
          lastLoggedAt: isoDateTime(2, 14, 20),
        }),
        book({
          id: 'maya-james',
          title: 'James',
          author: 'Percival Everett',
          coverUrl: cover('9780385550369'),
          genre: 'Fiction',
          status: 'read',
          startDate: isoDate(34),
          finishDate: isoDate(6),
          reaction: 'Damn.',
        }),
        book({
          id: 'maya-intermezzo',
          title: 'Intermezzo',
          author: 'Sally Rooney',
          coverUrl: cover('9780374602635'),
          genre: 'Fiction',
          status: 'read',
          startDate: isoDate(48),
          finishDate: isoDate(16),
          reaction: 'Slow burn.',
        }),
        book({
          id: 'maya-tomorrow',
          title: 'Tomorrow, and Tomorrow, and Tomorrow',
          author: 'Gabrielle Zevin',
          coverUrl: cover('9780593321201'),
          genre: 'Fiction',
          status: 'read',
          startDate: isoDate(120),
          finishDate: isoDate(72),
        }),
        book({
          id: 'maya-secret-history',
          title: 'The Secret History',
          author: 'Donna Tartt',
          coverUrl: coverId(744854),
          genre: 'Fiction',
          status: 'read',
          startDate: isoDate(210),
          finishDate: isoDate(168),
        }),
        book({
          id: 'maya-circe',
          title: 'Circe',
          author: 'Madeline Miller',
          coverUrl: cover('9780316556347'),
          genre: 'Fantasy',
          status: 'read',
          startDate: isoDate(280),
          finishDate: isoDate(240),
        }),
        book({
          id: 'maya-station-eleven',
          title: 'Station Eleven',
          author: 'Emily St. John Mandel',
          coverUrl: coverId(7369961),
          genre: 'Sci-Fi',
          status: 'read',
          startDate: isoDate(340),
          finishDate: isoDate(310),
        }),
        book({
          id: 'maya-hamnet',
          title: 'Hamnet',
          author: 'Maggie O’Farrell',
          coverUrl: cover('9780525657606'),
          genre: 'Historical',
          status: 'read',
          startDate: isoDate(400),
          finishDate: isoDate(365),
        }),
        book({
          id: 'maya-normal-people',
          title: 'Normal People',
          author: 'Sally Rooney',
          coverUrl: cover('9781984822178'),
          genre: 'Fiction',
          status: 'read',
          startDate: isoDate(470),
          finishDate: isoDate(440),
        }),
        book({
          id: 'maya-klara',
          title: 'Klara and the Sun',
          author: 'Kazuo Ishiguro',
          coverUrl: cover('9780593318171'),
          genre: 'Sci-Fi',
          status: 'read',
          startDate: isoDate(520),
          finishDate: isoDate(490),
        }),
        book({
          id: 'maya-little-life',
          title: 'A Little Life',
          author: 'Hanya Yanagihara',
          coverUrl: cover('9780804172707'),
          genre: 'Fiction',
          status: 'read',
          startDate: isoDate(600),
          finishDate: isoDate(540),
        }),
        book({
          id: 'maya-magicians',
          title: 'The Magicians',
          author: 'Lev Grossman',
          coverUrl: cover('9780452296299'),
          genre: 'Fantasy',
          status: 'dnf',
          startDate: isoDate(90),
        }),
      ],
    },
    {
      person: { id: 'sam', name: 'Sam', initial: 'S' },
      books: [
        book({
          id: 'sam-heaven-earth',
          title: 'The Heaven & Earth Grocery Store',
          author: 'James McBride',
          coverUrl: cover('9780593422946'),
          genre: 'Fiction',
          status: 'reading',
          startDate: isoDate(11),
          lastLoggedAt: isoDateTime(1, 20, 40),
        }),
        book({
          id: 'sam-wager',
          title: 'The Wager',
          author: 'David Grann',
          coverUrl: coverId(13245246),
          genre: 'Nonfiction',
          status: 'reading',
          startDate: isoDate(27),
          lastLoggedAt: isoDateTime(4, 13, 5),
        }),
        book({
          id: 'sam-demon',
          title: 'Demon Copperhead',
          author: 'Barbara Kingsolver',
          coverUrl: cover('9780063251922'),
          genre: 'Fiction',
          status: 'read',
          startDate: isoDate(50),
          finishDate: isoDate(4),
          reaction: 'Reread.',
        }),
        book({
          id: 'sam-covenant',
          title: 'The Covenant of Water',
          author: 'Abraham Verghese',
          coverUrl: cover('9780802162175'),
          genre: 'Fiction',
          status: 'read',
          startDate: isoDate(80),
          finishDate: isoDate(21),
        }),
        book({
          id: 'sam-overstory',
          title: 'The Overstory',
          author: 'Richard Powers',
          coverUrl: cover('9780393356687'),
          genre: 'Fiction',
          status: 'read',
          startDate: isoDate(160),
          finishDate: isoDate(110),
        }),
        book({
          id: 'sam-educated',
          title: 'Educated',
          author: 'Tara Westover',
          coverUrl: cover('9780399590504'),
          genre: 'Memoir',
          status: 'read',
          startDate: isoDate(250),
          finishDate: isoDate(220),
        }),
        book({
          id: 'sam-hmart',
          title: 'Crying in H Mart',
          author: 'Michelle Zauner',
          coverUrl: cover('9780525657743'),
          genre: 'Memoir',
          status: 'read',
          startDate: isoDate(310),
          finishDate: isoDate(290),
        }),
        book({
          id: 'sam-gilead',
          title: 'Gilead',
          author: 'Marilynne Robinson',
          coverUrl: cover('9780312424404'),
          genre: 'Fiction',
          status: 'read',
          startDate: isoDate(380),
          finishDate: isoDate(350),
        }),
        book({
          id: 'sam-bardo',
          title: 'Lincoln in the Bardo',
          author: 'George Saunders',
          coverUrl: cover('9780812995343'),
          genre: 'Fiction',
          status: 'read',
          startDate: isoDate(450),
          finishDate: isoDate(420),
        }),
        book({
          id: 'sam-hail-mary',
          title: 'Project Hail Mary',
          author: 'Andy Weir',
          coverUrl: cover('9780593135204'),
          genre: 'Sci-Fi',
          status: 'read',
          startDate: isoDate(510),
          finishDate: isoDate(485),
        }),
        book({
          id: 'sam-ministry',
          title: 'The Ministry for the Future',
          author: 'Kim Stanley Robinson',
          coverUrl: cover('9780316300131'),
          genre: 'Sci-Fi',
          status: 'dnf',
          startDate: isoDate(70),
        }),
      ],
    },
    {
      person: { id: 'alex', name: 'Alex', initial: 'A' },
      books: [
        book({
          id: 'alex-ancillary',
          title: 'Ancillary Justice',
          author: 'Ann Leckie',
          coverUrl: cover('9780316246620'),
          genre: 'Sci-Fi',
          status: 'reading',
          startDate: isoDate(8),
          lastLoggedAt: isoDateTime(0, 11, 15),
        }),
        book({
          id: 'alex-left-hand',
          title: 'The Left Hand of Darkness',
          author: 'Ursula K. Le Guin',
          coverUrl: cover('9780441478125'),
          genre: 'Sci-Fi',
          status: 'reading',
          startDate: isoDate(22),
          lastLoggedAt: isoDateTime(3, 22, 50),
        }),
        book({
          id: 'alex-empire',
          title: 'A Memory Called Empire',
          author: 'Arkady Martine',
          coverUrl: cover('9781529001587'),
          genre: 'Sci-Fi',
          status: 'read',
          startDate: isoDate(38),
          finishDate: isoDate(9),
          reaction: 'Damn.',
        }),
        book({
          id: 'alex-three-body',
          title: 'The Three-Body Problem',
          author: 'Cixin Liu',
          coverUrl: cover('9780765382030'),
          genre: 'Sci-Fi',
          status: 'read',
          startDate: isoDate(60),
          finishDate: isoDate(24),
        }),
        book({
          id: 'alex-dune',
          title: 'Dune',
          author: 'Frank Herbert',
          coverUrl: cover('9780441172719'),
          genre: 'Sci-Fi',
          status: 'read',
          startDate: isoDate(140),
          finishDate: isoDate(95),
        }),
        book({
          id: 'alex-neuromancer',
          title: 'Neuromancer',
          author: 'William Gibson',
          coverUrl: cover('9780441569595'),
          genre: 'Sci-Fi',
          status: 'read',
          startDate: isoDate(200),
          finishDate: isoDate(175),
        }),
        book({
          id: 'alex-hyperion',
          title: 'Hyperion',
          author: 'Dan Simmons',
          coverUrl: coverId(380332),
          genre: 'Sci-Fi',
          status: 'read',
          startDate: isoDate(260),
          finishDate: isoDate(230),
        }),
        book({
          id: 'alex-dispossessed',
          title: 'The Dispossessed',
          author: 'Ursula K. Le Guin',
          coverUrl: cover('9780061054884'),
          genre: 'Sci-Fi',
          status: 'read',
          startDate: isoDate(330),
          finishDate: isoDate(300),
        }),
        book({
          id: 'alex-kindred',
          title: 'Kindred',
          author: 'Octavia E. Butler',
          coverUrl: cover('9780807083697'),
          genre: 'Fiction',
          status: 'read',
          startDate: isoDate(390),
          finishDate: isoDate(360),
        }),
        book({
          id: 'alex-parable',
          title: 'Parable of the Sower',
          author: 'Octavia E. Butler',
          coverUrl: cover('9781538732182'),
          genre: 'Sci-Fi',
          status: 'read',
          startDate: isoDate(460),
          finishDate: isoDate(430),
        }),
        book({
          id: 'alex-children',
          title: 'Children of Time',
          author: 'Adrian Tchaikovsky',
          coverUrl: cover('9781447273288'),
          genre: 'Sci-Fi',
          status: 'read',
          startDate: isoDate(530),
          finishDate: isoDate(500),
        }),
      ],
    },
  ];
}
