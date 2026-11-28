import { Link } from 'react-router-dom';
import { urlFor } from '../../sanityApiClient/sanityClient';
import EditorialImage from './EditorialImage';
import PageHeader from './PageHeader';

interface WritingLink {
  title?: string;
  url?: string;
}

interface Book extends WritingLink {
  id?: string;
  isbn?: string;
  pages?: number;
  description?: string;
  purchaseAvailable?: boolean;
  image?: { asset?: { _id?: string } };
}

interface WritingsProps {
  title: string;
  description?: string;
  linksData?: WritingLink[];
  booksData?: Book[];
  status?: string;
  emptyMessage?: string;
}

function parseWritingUrl(value?: string) {
  try {
    const url = new URL(value?.trim() ?? '');
    if (
      /^https?:$/.test(url.protocol) &&
      /^[a-z\d.-]+\.[a-z]{2,}$/i.test(url.hostname) &&
      !/(^|\.)selar\.(co|com)$/i.test(url.hostname)
    ) return url;
  } catch {
    // Older CMS records can have invalid or missing URLs.
  }
  return undefined;
}

function entryName(title?: string) {
  const value = title?.trim();
  return value && !/^(?:coming soon[.!]*|.*\bselar\b.*)$/i.test(value) ? value : undefined;
}

export default function WritingsComponent({
  title,
  description,
  linksData = [],
  booksData = [],
  status,
  emptyMessage = 'No entries are available.',
}: WritingsProps) {
  const groupedBooks = new Map<string, Book & { title: string }>();
  for (const book of booksData) {
    const name = entryName(book.title);
    if (!name) continue;
    const key = book.id ?? name.replace(/&/g, 'and').replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
    const existing = groupedBooks.get(key);
    if (!existing || (!existing.image?.asset?._id && book.image?.asset?._id)) {
      groupedBooks.set(key, { ...book, title: name });
    }
  }

  const usedCovers = new Set<string>();
  const links = linksData.flatMap((entry) => {
    const name = entryName(entry.title);
    const url = parseWritingUrl(entry.url);
    return name && url ? [{ name, url }] : [];
  });

  return (
    <section className="site-wrap page-shell">
      <PageHeader eyebrow="Scholarship" title={title} description={description} />
      {status && <p role="status">{status}</p>}
      {!status && groupedBooks.size === 0 && links.length === 0 && <p>{emptyMessage}</p>}
      {links.length > 0 && (
        <ul className="surface-card mb-6 list-disc space-y-3 py-5 pl-9 pr-5 marker:text-gold-ink">
          {links.map(({ name, url }) => (
            <li key={url.href}>
              <a className="text-link" href={url.href} target="_blank" rel="noopener noreferrer">{name}</a>
            </li>
          ))}
        </ul>
      )}
      {groupedBooks.size > 0 && (
        <ul className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {[...groupedBooks].map(([key, book]) => {
            const asset = book.image?.asset?._id;
            const cover = asset && !usedCovers.has(asset)
              ? urlFor(asset).width(480).quality(80).format('webp').url()
              : undefined;
            if (asset) usedCovers.add(asset);
            const url = book.purchaseAvailable === false ? undefined : parseWritingUrl(book.url);
            return (
              <li className="surface-card flex flex-col overflow-hidden" key={key}>
                <div className="relative aspect-[2/3] bg-cream">
                  {cover ? (
                    <EditorialImage src={cover} alt="" loading="lazy" className="absolute inset-0 block h-full w-full object-contain" />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-muted">Cover unavailable</span>
                  )}
                </div>
                <div className="flex flex-1 flex-col items-start gap-3 p-3 sm:p-4">
                  <h2 className="text-base leading-snug [overflow-wrap:anywhere]">{book.title}</h2>
                  {(book.isbn || book.pages) && (
                    <dl className="w-full space-y-1 text-sm text-muted">
                      {book.isbn && <div><dt className="inline font-semibold">ISBN </dt><dd className="inline [overflow-wrap:anywhere]">{book.isbn}</dd></div>}
                      {book.pages && <div><dt className="inline font-semibold">Pages </dt><dd className="inline">{book.pages}</dd></div>}
                    </dl>
                  )}
                  {book.description && (
                    <details className="w-full text-sm">
                      <summary className="cursor-pointer font-semibold">About the book</summary>
                      <p className="mt-2 leading-relaxed text-muted">{book.description}</p>
                    </details>
                  )}
                  {book.id ? (
                    <Link className="text-link mt-auto" to={`/contact?book=${encodeURIComponent(book.id)}`}
                      aria-label={`Inquire about ordering ${book.title}`}>
                      Order inquiry
                    </Link>
                  ) : url && (
                    <a className="text-link mt-auto" href={url.href} target="_blank" rel="noopener noreferrer"
                      aria-label={`View ${book.title}`}>View title</a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
