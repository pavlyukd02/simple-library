import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { booksApi, Book, BorrowRecord } from '../api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function BookDetail() {
  const { id } = useParams<{ id: string }>();
  const [book, setBook] = useState<Book | null>(null);
  const [borrowHistory, setBorrowHistory] = useState<BorrowRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      loadBook();
      loadBorrowHistory();
    }
  }, [id]);

  const loadBook = async () => {
    try {
      const bookData = await booksApi.getById(Number(id));
      setBook(bookData);
    } catch (err) {
      setError('Ошибка загрузки книги');
      console.error(err);
    }
  };

  const loadBorrowHistory = async () => {
    try {
      const history = await booksApi.getBorrowHistory(Number(id));
      setBorrowHistory(history);
    } catch (err) {
      console.error('Ошибка загрузки истории заимствований:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl">Загрузка...</div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="text-red-600 text-center">
        {error || 'Книга не найдена'}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to="/" className="text-blue-600 hover:text-blue-800">
          ← Назад к списку
        </Link>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-3xl mb-2">{book.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-xl font-semibold mb-4">Информация о книге</h2>
              <div className="space-y-3">
                <div><span className="font-medium">ISBN:</span> {book.isbn}</div>
                <div><span className="font-medium">Дата публикации:</span> {new Date(book.publishDate).toLocaleDateString()}</div>
                <div><span className="font-medium">Издатель:</span> {book.publisher.name} ({book.publisher.establishedYear})</div>
                <div><span className="font-medium">Копии:</span> {book.copiesAvailable} из {book.copiesTotal} доступно</div>
              </div>

              <div className="mt-6">
                <h3 className="font-semibold mb-2">Авторы:</h3>
                <div className="flex flex-wrap gap-2">
                  {book.authors.map(author => (
                    <Badge key={author.id} variant="outline">{author.fullName}</Badge>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <h3 className="font-semibold mb-2">Жанры:</h3>
                <div className="flex flex-wrap gap-2">
                  {book.genres.map(genre => (
                    <Badge key={genre.id} variant="secondary">{genre.name}</Badge>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <Badge variant={book.copiesAvailable > 0 ? 'default' : 'destructive'} className="px-4 py-2 text-base">
                  {book.copiesAvailable > 0 ? 'Доступна для заимствования' : 'Недоступна'}
                </Badge>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-4">История заимствований</h2>
              {borrowHistory.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {borrowHistory.map(record => (
                    <Card key={record.id} className="border border-muted">
                      <CardContent className="p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-medium">{record.borrower.name}</div>
                            <div className="text-sm text-muted-foreground">{record.borrower.email}</div>
                          </div>
                          <Badge variant={record.returnedAt ? 'default' : 'secondary'} className="text-xs">
                            {record.returnedAt ? 'Возвращена' : 'Заимствована'}
                          </Badge>
                        </div>
                        <div className="mt-2 text-sm text-muted-foreground">
                          <div>Заимствована: {new Date(record.borrowedAt).toLocaleString()}</div>
                          {record.returnedAt && (
                            <div>Возвращена: {new Date(record.returnedAt).toLocaleString()}</div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-muted-foreground">История заимствований пуста</div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="text-center">
        <Button asChild size="lg" className="mt-2">
          <Link to="/borrow">
            Заимствовать/Вернуть книгу
          </Link>
        </Button>
      </div>
    </div>
  );
} 