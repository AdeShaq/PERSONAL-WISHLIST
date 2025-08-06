import React, { useState, useEffect, useMemo, useRef } from 'react'; // Added useRef
import { Book } from '../types';
import { gsap } from 'gsap';

interface BookTrackerProps {
  books: Book[];
  onAddBook: (book: Omit<Book, 'id'>) => void;
  onUpdateBook: (book: Book) => void;
  onDeleteBook: (id: string) => void;
}

const BookTracker: React.FC<BookTrackerProps> = ({ books, onAddBook, onUpdateBook, onDeleteBook }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalPages, setTotalPages] = useState<number | ''>('');
  const [currentPage, setCurrentPage] = useState<number | ''>('');
  const [coverImage, setCoverImage] = useState('');

  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showAddForm && formRef.current) {
      gsap.fromTo(formRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' });
    }
  }, [showAddForm]);

  const handleAddOrUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || totalPages === '' || totalPages <= 0) {
      alert('Please fill in all required fields: Title, Author, and Total Pages (must be greater than 0).');
      return;
    }

    const bookData: Omit<Book, 'id'> = {
      title: title.trim(),
      author: author.trim(),
      totalPages: Number(totalPages),
      currentPage: Number(currentPage) || 0, // Default to 0 if empty
      coverImage: coverImage.trim() || undefined,
    };

    if (editingBook) {
      onUpdateBook({ ...bookData, id: editingBook.id });
      setEditingBook(null);
    } else {
      onAddBook(bookData);
    }
    
    // Reset form
    setTitle('');
    setAuthor('');
    setTotalPages('');
    setCurrentPage('');
    setCoverImage('');
    setShowAddForm(false);
  };

  const handleEditClick = (book: Book) => {
    setEditingBook(book);
    setTitle(book.title);
    setAuthor(book.author);
    setTotalPages(book.totalPages);
    setCurrentPage(book.currentPage);
    setCoverImage(book.coverImage || '');
    setShowAddForm(true);
  };

  const handleCancelEdit = () => {
    setEditingBook(null);
    setTitle('');
    setAuthor('');
    setTotalPages('');
    setCurrentPage('');
    setCoverImage('');
    setShowAddForm(false);
  };

  const handleProgressChange = (bookId: string, newPage: number) => {
    const bookToUpdate = books.find(b => b.id === bookId);
    if (bookToUpdate) {
      const updatedBook: Book = {
        ...bookToUpdate,
        currentPage: Math.min(Math.max(0, newPage), bookToUpdate.totalPages), // Ensure within bounds
      };
      onUpdateBook(updatedBook);
    }
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6">
      <h3 className="text-xl font-bold text-white mb-4">Book Tracker</h3>

      <button
        onClick={() => setShowAddForm(prev => !prev)}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-300 mb-6"
      >
        {showAddForm ? 'Cancel' : 'Add New Book'}
      </button>

      {showAddForm && (
        <div ref={formRef} className="bg-gray-700/50 p-4 rounded-lg mb-6 space-y-4">
          <h4 className="text-lg font-bold text-white">{editingBook ? 'Edit Book' : 'Add New Book'}</h4>
          <form onSubmit={handleAddOrUpdateSubmit} className="space-y-3">
            <div>
              <label htmlFor="bookTitle" className="block text-sm font-medium text-gray-300 mb-1">Title</label>
              <input
                type="text"
                id="bookTitle"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-2 rounded-lg bg-gray-600 border border-gray-500 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-400 outline-none"
                placeholder="e.g., The Hitchhiker's Guide to the Galaxy"
                required
              />
            </div>
            <div>
              <label htmlFor="bookAuthor" className="block text-sm font-medium text-gray-300 mb-1">Author</label>
              <input
                type="text"
                id="bookAuthor"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full p-2 rounded-lg bg-gray-600 border border-gray-500 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-400 outline-none"
                placeholder="e.g., Douglas Adams"
                required
              />
            </div>
            <div>
              <label htmlFor="bookTotalPages" className="block text-sm font-medium text-gray-300 mb-1">Total Pages</label>
              <input
                type="number"
                id="bookTotalPages"
                value={totalPages}
                onChange={(e) => setTotalPages(parseInt(e.target.value) || '')}
                className="w-full p-2 rounded-lg bg-gray-600 border border-gray-500 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-400 outline-none"
                placeholder="e.g., 250"
                min="1"
                required
              />
            </div>
            <div>
              <label htmlFor="bookCurrentPage" className="block text-sm font-medium text-gray-300 mb-1">Current Page</label>
              <input
                type="number"
                id="bookCurrentPage"
                value={currentPage}
                onChange={(e) => setCurrentPage(parseInt(e.target.value) || '')}
                className="w-full p-2 rounded-lg bg-gray-600 border border-gray-500 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-400 outline-none"
                placeholder="e.g., 50"
                min="0"
                max={Number(totalPages) || undefined}
              />
            </div>
            <div>
              <label htmlFor="bookCoverImage" className="block text-sm font-medium text-gray-300 mb-1">Cover Image URL (Optional)</label>
              <input
                type="url"
                id="bookCoverImage"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                className="w-full p-2 rounded-lg bg-gray-600 border border-gray-500 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-400 outline-none"
                placeholder="e.g., https://example.com/cover.jpg"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-300"
              >
                {editingBook ? 'Save Changes' : 'Add Book'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Book List */}
      <div className="space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
        {books.length > 0 ? (
          books.map(book => {
            const progress = book.totalPages > 0 ? (book.currentPage / book.totalPages) * 100 : 0;
            const progressBarColor = progress >= 100 ? 'bg-green-500' : 'bg-blue-500';

            return (
              <div key={book.id} className="bg-gray-700/50 p-4 rounded-lg flex items-center space-x-4">
                <img
                  src={book.coverImage || `https://placehold.co/80x100/334155/ffffff?text=${book.title.substring(0,1)}`}
                  alt={`${book.title} cover`}
                  className="w-16 h-20 object-cover rounded-md flex-shrink-0"
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src=`https://placehold.co/80x100/334155/ffffff?text=${book.title.substring(0,1)}`; }}
                />
                <div className="flex-grow">
                  <h4 className="text-lg font-semibold text-white">{book.title}</h4>
                  <p className="text-gray-400 text-sm mb-2">by {book.author}</p>
                  <div className="flex justify-between items-center text-sm text-gray-300 mb-1">
                    <span>Page: {book.currentPage} / {book.totalPages}</span>
                    <span>{progress.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-2">
                    <div
                      className={`${progressBarColor} h-2 rounded-full`}
                      style={{ width: `${Math.min(100, progress)}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center mt-3 gap-2">
                    <label htmlFor={`progress-${book.id}`} className="sr-only">Update progress for {book.title}</label>
                    <input
                      id={`progress-${book.id}`}
                      type="number"
                      value={book.currentPage}
                      onChange={(e) => handleProgressChange(book.id, parseInt(e.target.value) || 0)}
                      className="w-20 p-1 rounded-md bg-gray-600 border border-gray-500 text-white text-sm focus:ring-1 focus:ring-blue-400 outline-none"
                      min="0"
                      max={book.totalPages}
                    />
                    <span className="text-gray-400 text-sm">pages read</span>
                  </div>
                </div>
                <div className="flex flex-col space-y-2 ml-4">
                  <button
                    onClick={() => handleEditClick(book)}
                    className="p-2 rounded-full text-gray-400 hover:bg-yellow-500/20 hover:text-yellow-400 transition-colors duration-200"
                    aria-label={`Edit ${book.title}`}
                    title="Edit Book"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onDeleteBook(book.id)}
                    className="p-2 rounded-full text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-colors duration-200"
                    aria-label={`Delete ${book.title}`}
                    title="Delete Book"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-center text-gray-400 py-8">No books added yet. Add your first book!</p>
        )}
      </div>
    </div>
  );
};

export default BookTracker;
