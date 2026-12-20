export interface BookInfo {
  title: string;
  author: string;
  coverUrl?: string;
  pageCount?: number;
  isbn?: string;
  description?: string;
  publishedDate?: string;
}

export async function lookupByISBN(isbn: string): Promise<BookInfo | null> {
  const cleanISBN = isbn.replace(/[-\s]/g, '');
  
  // Try Google Books first
  try {
    const googleResult = await fetchGoogleBooks(`isbn:${cleanISBN}`);
    if (googleResult) return googleResult;
  } catch (e) {
    console.error('Google Books lookup failed:', e);
  }
  
  // Fallback to Open Library
  try {
    const openLibResult = await fetchOpenLibrary(cleanISBN);
    if (openLibResult) return openLibResult;
  } catch (e) {
    console.error('Open Library lookup failed:', e);
  }
  
  return null;
}

export async function searchBooks(query: string): Promise<BookInfo[]> {
  if (query.length < 2) return [];
  
  // Try Google Books first
  try {
    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=8&printType=books`
    );
    
    if (response.ok) {
      const data = await response.json();
      
      if (data.items && data.items.length > 0) {
        return data.items
          .map((item: GoogleBooksItem): BookInfo | null => {
            const info = item.volumeInfo;
            if (!info.title) return null;
            
            return {
              title: info.title,
              author: info.authors?.join(', ') || 'Unknown Author',
              coverUrl: info.imageLinks?.thumbnail?.replace('http:', 'https:') || 
                       info.imageLinks?.smallThumbnail?.replace('http:', 'https:'),
              pageCount: info.pageCount,
              isbn: info.industryIdentifiers?.find(
                (id: { type: string }) => id.type === 'ISBN_13' || id.type === 'ISBN_10'
              )?.identifier,
              description: info.description,
              publishedDate: info.publishedDate,
            };
          })
          .filter((book: BookInfo | null): book is BookInfo => book !== null);
      }
    }
  } catch (e) {
    console.error('Google Books search failed:', e);
  }
  
  // Fallback to Open Library search
  try {
    return await searchOpenLibrary(query);
  } catch (e) {
    console.error('Open Library search failed:', e);
    return [];
  }
}

async function searchOpenLibrary(query: string): Promise<BookInfo[]> {
  const response = await fetch(
    `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=8&fields=title,author_name,cover_i,number_of_pages_median,isbn,first_publish_year`
  );
  
  if (!response.ok) return [];
  
  const data = await response.json();
  
  if (!data.docs || data.docs.length === 0) return [];
  
  return data.docs.map((doc: OpenLibraryDoc): BookInfo => ({
    title: doc.title || 'Unknown Title',
    author: doc.author_name?.join(', ') || 'Unknown Author',
    coverUrl: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : undefined,
    pageCount: doc.number_of_pages_median,
    isbn: doc.isbn?.[0],
    publishedDate: doc.first_publish_year?.toString(),
  }));
}

interface OpenLibraryDoc {
  title?: string;
  author_name?: string[];
  cover_i?: number;
  number_of_pages_median?: number;
  isbn?: string[];
  first_publish_year?: number;
}

interface GoogleBooksItem {
  volumeInfo: {
    title?: string;
    authors?: string[];
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
    pageCount?: number;
    industryIdentifiers?: Array<{ type: string; identifier: string }>;
    description?: string;
    publishedDate?: string;
  };
}

async function fetchGoogleBooks(query: string): Promise<BookInfo | null> {
  const response = await fetch(
    `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=1`
  );
  
  if (!response.ok) return null;
  
  const data = await response.json();
  
  if (!data.items || data.items.length === 0) return null;
  
  const item = data.items[0];
  const info = item.volumeInfo;
  
  return {
    title: info.title || 'Unknown Title',
    author: info.authors?.join(', ') || 'Unknown Author',
    coverUrl: info.imageLinks?.thumbnail?.replace('http:', 'https:').replace('&edge=curl', '') ||
              info.imageLinks?.smallThumbnail?.replace('http:', 'https:'),
    pageCount: info.pageCount,
    isbn: info.industryIdentifiers?.find(
      (id: { type: string }) => id.type === 'ISBN_13' || id.type === 'ISBN_10'
    )?.identifier,
    description: info.description,
    publishedDate: info.publishedDate,
  };
}

async function fetchOpenLibrary(isbn: string): Promise<BookInfo | null> {
  const response = await fetch(
    `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`
  );
  
  if (!response.ok) return null;
  
  const data = await response.json();
  const bookData = data[`ISBN:${isbn}`];
  
  if (!bookData) return null;
  
  return {
    title: bookData.title || 'Unknown Title',
    author: bookData.authors?.map((a: { name: string }) => a.name).join(', ') || 'Unknown Author',
    coverUrl: bookData.cover?.large || bookData.cover?.medium || bookData.cover?.small,
    pageCount: bookData.number_of_pages,
    isbn: isbn,
    publishedDate: bookData.publish_date,
  };
}
