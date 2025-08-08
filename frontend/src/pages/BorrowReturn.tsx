import { useState, useEffect } from 'react';
import { booksApi, borrowApi, userApi, Book, BorrowRecord } from '../api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

function getUserIdFromJWT(): number | null {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.userId || payload.sub;
  } catch {
    return null;
  }
}

export function BorrowReturn() {
  const [books, setBooks] = useState<Book[]>([]);
  const [borrowedBooks, setBorrowedBooks] = useState<BorrowRecord[]>([]);
  const [selectedBookId, setSelectedBookId] = useState('');
  const [action, setAction] = useState<'borrow' | 'return'>('borrow');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadBooks();
    loadBorrowedBooks();
  }, []);

  const loadBooks = async () => {
    try {
      const response = await booksApi.getAll({ limit: 100 });
      setBooks(response.books);
    } catch (err) {
      console.error('Ошибка загрузки книг:', err);
    }
  };

  const loadBorrowedBooks = async () => {
    try {
      const userId = getUserIdFromJWT();
      if (userId) {
        const response = await userApi.getBorrowHistory(userId);
        setBorrowedBooks(response);
      }
    } catch (err) {
      console.error('Ошибка загрузки заимствованных книг:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = getUserIdFromJWT();
    if (!selectedBookId || !userId) {
      setMessage('Пожалуйста, выберите книгу.');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      if (action === 'borrow') {
        await borrowApi.borrow({
          bookId: Number(selectedBookId),
          borrowerId: userId,
        });
        setMessage('Книга успешно заимствована!');
      } else {
        await borrowApi.return({
          bookId: Number(selectedBookId),
          borrowerId: userId,
        });
        setMessage('Книга успешно возвращена!');
      }
      await loadBooks();
      await loadBorrowedBooks();
      setSelectedBookId('');
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl">Заимствование / Возврат книг</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Действие</label>
              <div className="flex space-x-4">
                <Button
                  type="button"
                  variant={action === 'borrow' ? 'default' : 'outline'}
                  onClick={() => {
                    setAction('borrow');
                    setSelectedBookId('');
                  }}
                >
                  Заимствовать
                </Button>
                <Button
                  type="button"
                  variant={action === 'return' ? 'default' : 'outline'}
                  onClick={() => {
                    setAction('return');
                    setSelectedBookId('');
                  }}
                >
                  Вернуть
                </Button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Книга</label>
              <Select value={selectedBookId} onValueChange={setSelectedBookId} required>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={action === 'borrow' ? "Выберите книгу для заимствования" : "Выберите книгу для возврата"} />
                </SelectTrigger>
                <SelectContent>
                  {action === 'borrow' ? (
                    // Для заимствования показываем все доступные книги
                    books.map(book => (
                      <SelectItem key={book.id} value={String(book.id)}>
                        {book.title} — Доступно: {book.copiesAvailable}/{book.copiesTotal}
                      </SelectItem>
                    ))
                  ) : (
                    // Для возврата показываем только заимствованные книги
                    borrowedBooks
                      .filter(record => !record.returnedAt) // Только активные заимствования
                      .map(record => (
                        <SelectItem key={record.book.id} value={String(record.book.id)}>
                          {record.book.title} — Заимствована: {new Date(record.borrowedAt).toLocaleDateString()}
                        </SelectItem>
                      ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Обработка...' : action === 'borrow' ? 'Заимствовать' : 'Вернуть'}
            </Button>
          </form>
          {message && (
            <Alert variant={message.includes('успешно') ? 'default' : 'destructive'} className="mt-4">
              <AlertTitle>{message.includes('успешно') ? 'Успех' : 'Ошибка'}</AlertTitle>
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-xl">Правила заимствования</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-gray-600">
            <li>• Максимум 5 книг одновременно</li>
            <li>• Книга должна быть доступна</li>
            <li>• Нельзя заимствовать одну книгу дважды</li>
            <li>• Возвращать можно только заимствованные книги</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}