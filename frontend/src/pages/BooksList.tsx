import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { booksApi, Book } from '../api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function BooksList() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [sortBy, setSortBy] = useState('title');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    loadBooks();
  }, [page, sortBy, order]);

  const loadBooks = async () => {
    try {
      setLoading(true);
      const response = await booksApi.getAll({ page, limit, sortBy, order });
      setBooks(response.books);
      setTotalPages(response.totalPages);
    } catch (err) {
      setError('Ошибка загрузки книг');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl">Загрузка...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-600 text-center">
        {error}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <h1 className="text-3xl font-bold">Книги</h1>
        <div className="flex flex-wrap gap-2 md:gap-4 items-center">
          <Input
            type="text"
            placeholder="Поиск по названию..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-44"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border rounded-md text-sm"
          >
            <option value="title">По названию</option>
            <option value="publishDate">По дате публикации</option>
          </select>
          <Button variant="outline" onClick={() => setOrder(order === 'asc' ? 'desc' : 'asc')}>
            {order === 'asc' ? '↑' : '↓'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 ">
        {filteredBooks.map((book) => (
          <Link key={book.id} to={`/books/${book.id}`} className="block">
            <Card className="hover:shadow-lg transition-transform duration-400 hover:scale-105 cursor-pointer h-full ">
              <CardHeader>
                <CardTitle className="text-lg">
                  {book.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm text-muted-foreground">ISBN: {book.isbn}</div>
                <div className="text-sm">Авторы: {book.authors.map(a => a.fullName).join(', ')}</div>
                <div className="text-sm">Жанры: {book.genres.map(g => g.name).join(', ')}</div>
                <div className="text-sm">Издатель: {book.publisher.name}</div>
                <div className="text-sm">Доступно: {book.copiesAvailable} из {book.copiesTotal}</div>
                <div className="mt-2">
                  <Badge variant={book.copiesAvailable > 0 ? 'default' : 'destructive'}>
                    {book.copiesAvailable > 0 ? 'Доступна' : 'Недоступна'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {filteredBooks.length === 0 && (
        <div className="text-center text-gray-500 mt-8">
          Книги не найдены
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center mt-8 gap-2">
          <Button variant="outline" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>
            Назад
          </Button>
          <span className="px-4 py-2">
            Страница {page} из {totalPages}
          </span>
          <Button variant="outline" onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}>
            Вперед
          </Button>
        </div>
      )}
    </div>
  );
} 