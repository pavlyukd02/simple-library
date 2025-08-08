import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { userApi, BorrowRecord } from '../api/client';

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

export function BorrowHistory() {
  const [history, setHistory] = useState<BorrowRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const userId = getUserIdFromJWT();
      if (!userId) throw new Error('Не удалось определить пользователя');
      const data = await userApi.getBorrowHistory(userId);
      setHistory(data);
    } catch (err) {
      setError('Ошибка загрузки истории заимствований');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">История ваших заимствований</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 bg-muted animate-pulse rounded" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">История ваших заимствований</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mt-4">
              <div className="bg-red-100 text-red-800 p-4 rounded-lg text-center">{error}</div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto mt-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">История ваших заимствований</CardTitle>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <div className="bg-muted text-muted-foreground p-6 rounded-lg text-center">У вас нет заимствованных книг</div>
          ) : (
            <div className="space-y-4">
              {history.map((record) => (
                <Card key={record.id} className="border border-muted shadow-none">
                  <CardContent className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                    <div>
                      <div className="font-medium text-lg">{record.book.title}</div>
                      <div className="text-sm text-muted-foreground">ISBN: {record.book.isbn}</div>
                      <div className="text-sm text-muted-foreground">Издатель: {record.book.publisher?.name ?? '—'}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant={record.returnedAt ? 'default' : 'secondary'} className="mb-1">
                        {record.returnedAt ? 'Возвращена' : 'В пользовании'}
                      </Badge>
                      <div className="text-xs text-muted-foreground">Взята: {new Date(record.borrowedAt).toLocaleString()}</div>
                      {record.returnedAt && (
                        <div className="text-xs text-muted-foreground">Возвращена: {new Date(record.returnedAt).toLocaleString()}</div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default BorrowHistory;
