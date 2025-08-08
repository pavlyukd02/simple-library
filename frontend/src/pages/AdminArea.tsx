import { useState, useEffect } from 'react';
import { authorsApi, genresApi, publishersApi, Author, Genre, Publisher, booksApi } from '../api/client';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

import { Modal } from '@/components/ui/modal';

type TabValue = 'authors' | 'genres' | 'publishers' | 'books';

export function AdminArea() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [activeTab, setActiveTab] = useState<TabValue>('authors');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'success' | 'error' | 'info';
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [authorsData, genresData, publishersData] = await Promise.all([
        authorsApi.getAll(),
        genresApi.getAll(),
        publishersApi.getAll(),
      ]);
      setAuthors(authorsData);
      setGenres(genresData);
      setPublishers(publishersData);
    } catch (err) {
      console.error('Ошибка загрузки данных:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const title = formData.get('title') as string;
    const isbn = formData.get('isbn') as string;
    const publishDate = formData.get('publishDate') as string;
    const copiesTotal = Number(formData.get('copiesTotal'));
    const publisherId = Number(formData.get('publisherId'));
    // Получаем все выбранные значения multiple-select
    const authorIds = Array.from(formData.getAll('authorIds')).map(Number);
    const genreIds = Array.from(formData.getAll('genreIds')).map(Number);
    try {
      await booksApi.create({
        title,
        isbn,
        publishDate,
        copiesTotal,
        copiesAvailable: copiesTotal,
        publisherId,
        authorIds,
        genreIds
      });
      await loadData();
      form.reset();
      setModal({
        isOpen: true,
        title: 'Успех!',
        message: `Книга "${title}" успешно добавлена в библиотеку.`,
        type: 'success'
      });
    } catch (err: any) {
      setModal({
        isOpen: true,
        title: 'Ошибка',
        message: err.response?.data?.message || 'Ошибка создания книги',
        type: 'error'
      });
    }
  };

  const handleCreateAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const fullName = formData.get('fullName') as string;
    const birthDate = formData.get('birthDate') as string;

    try {
      await authorsApi.create({ fullName, birthDate });
      await loadData();
      (e.target as HTMLFormElement).reset();
      setModal({
        isOpen: true,
        title: 'Успех!',
        message: `Автор "${fullName}" успешно добавлен.`,
        type: 'success'
      });
    } catch (err: any) {
      setModal({
        isOpen: true,
        title: 'Ошибка',
        message: err.response?.data?.message || 'Ошибка создания автора',
        type: 'error'
      });
    }
  };

  const handleCreateGenre = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const name = formData.get('name') as string;

    try {
      await genresApi.create(name);
      await loadData();
      (e.target as HTMLFormElement).reset();
      setModal({
        isOpen: true,
        title: 'Успех!',
        message: `Жанр "${name}" успешно добавлен.`,
        type: 'success'
      });
    } catch (err: any) {
      setModal({
        isOpen: true,
        title: 'Ошибка',
        message: err.response?.data?.message || 'Ошибка создания жанра',
        type: 'error'
      });
    }
  };

  const handleCreatePublisher = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const name = formData.get('name') as string;
    const establishedYear = Number(formData.get('establishedYear'));

    try {
      await publishersApi.create({ name, establishedYear });
      await loadData();
      (e.target as HTMLFormElement).reset();
      setModal({
        isOpen: true,
        title: 'Успех!',
        message: `Издатель "${name}" успешно добавлен.`,
        type: 'success'
      });
    } catch (err: any) {
      setModal({
        isOpen: true,
        title: 'Ошибка',
        message: err.response?.data?.message || 'Ошибка создания издателя',
        type: 'error'
      });
    }
  };


  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10">
      <Card>
        <CardHeader>
          <CardTitle>Админская панель</CardTitle>
        </CardHeader>
        <CardContent>
         
          <Tabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as TabValue)}
            className="w-full"
          >
            <TabsList className="mb-6">
              <TabsTrigger value="authors">Авторы</TabsTrigger>
              <TabsTrigger value="genres">Жанры</TabsTrigger>
              <TabsTrigger value="publishers">Издатели</TabsTrigger>
              <TabsTrigger value="books">Книги</TabsTrigger>
            </TabsList>

            {/* ... (остальной JSX без изменений) ... */}
            <TabsContent value="books">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h2 className="text-lg font-semibold mb-4">Добавить книгу</h2>
                  <form onSubmit={handleCreateBook} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="book-title">Название</Label>
                      <Input id="book-title" name="title" type="text" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="book-isbn">ISBN</Label>
                      <Input id="book-isbn" name="isbn" type="text" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="book-publishDate">Дата публикации</Label>
                      <Input id="book-publishDate" name="publishDate" type="date" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="book-copiesTotal">Количество экземпляров</Label>
                      <Input id="book-copiesTotal" name="copiesTotal" type="number" min="1" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="book-publisher">Издатель</Label>
                      <select id="book-publisher" name="publisherId" className="w-full border rounded p-2" required>
                        <option value="">Выберите издателя</option>
                        {publishers.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="book-authors">Авторы</Label>
                      <select id="book-authors" name="authorIds" multiple className="w-full border rounded p-2" required>
                        {authors.map(a => (
                          <option key={a.id} value={a.id}>{a.fullName}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="book-genres">Жанры</Label>
                      <select id="book-genres" name="genreIds" multiple className="w-full border rounded p-2" required>
                        {genres.map(g => (
                          <option key={g.id} value={g.id}>{g.name}</option>
                        ))}
                      </select>
                    </div>
                    <Button type="submit" className="w-full">Добавить книгу</Button>
                  </form>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="authors">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h2 className="text-lg font-semibold mb-4">Добавить автора</h2>
                  <form onSubmit={handleCreateAuthor} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="author-fullName">Полное имя</Label>
                      <Input id="author-fullName" name="fullName" type="text" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="author-birthDate">Дата рождения</Label>
                      <Input id="author-birthDate" name="birthDate" type="date" required />
                    </div>
                    <Button type="submit" className="w-full">Добавить автора</Button>
                  </form>
                </div>
                <div>
                  <h2 className="text-lg font-semibold mb-4">Список авторов</h2>
                  <div className="space-y-2">
                    {authors.map(author => (
                      <Card key={author.id} className="p-3">
                        <p className="font-medium">{author.fullName}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(author.birthDate).toLocaleDateString()}
                        </p>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="genres">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h2 className="text-lg font-semibold mb-4">Добавить жанр</h2>
                  <form onSubmit={handleCreateGenre} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="genre-name">Название жанра</Label>
                      <Input id="genre-name" name="name" type="text" required />
                    </div>
                    <Button type="submit" className="w-full">Добавить жанр</Button>
                  </form>
                </div>
                <div>
                  <h2 className="text-lg font-semibold mb-4">Список жанров</h2>
                  <div className="space-y-2">
                    {genres.map(genre => (
                      <Card key={genre.id} className="p-3">
                        <p className="font-medium">{genre.name}</p>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="publishers">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h2 className="text-lg font-semibold mb-4">Добавить издателя</h2>
                  <form onSubmit={handleCreatePublisher} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="publisher-name">Название издательства</Label>
                      <Input id="publisher-name" name="name" type="text" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="publisher-year">Год основания</Label>
                      <Input id="publisher-year" name="establishedYear" type="number" min="1800" max={new Date().getFullYear()} required />
                    </div>
                    <Button type="submit" className="w-full">Добавить издателя</Button>
                  </form>
                </div>
                <div>
                  <h2 className="text-lg font-semibold mb-4">Список издателей</h2>
                  <div className="space-y-2">
                    {publishers.map(publisher => (
                      <Card key={publisher.id} className="p-3">
                        <p className="font-medium">{publisher.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Основан в {publisher.establishedYear} году
                        </p>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Modal
        isOpen={modal.isOpen}
        onClose={() => setModal(prev => ({ ...prev, isOpen: false }))}
        title={modal.title}
        message={modal.message}
        type={modal.type}
      />
    </div>
  );
}