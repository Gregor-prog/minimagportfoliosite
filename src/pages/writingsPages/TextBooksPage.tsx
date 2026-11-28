import { useEffect } from 'react';
import WritingsComponent from '../../components/WritingsComponent';
import { useAuthorContext } from '../../hooks/AuthorContext';
import textbooks from './textbookCatalogue.json';

export default function TextBooksPage() {
  const { authorName } = useAuthorContext();

  useEffect(() => {
    document.title = `Textbooks - ${authorName}`;
  }, [authorName]);

  return (
    <WritingsComponent
      title="Textbooks"
      description="Browse the catalogue and inquire about ordering books directly."
      booksData={textbooks.map((book) => ({
        ...book,
        image: book.coverAsset ? { asset: { _id: book.coverAsset } } : undefined,
      }))}
    />
  );
}
