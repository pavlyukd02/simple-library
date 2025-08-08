import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export type Book = {
  id: number;
  title: string;
  isbn: string;
  publishDate: string;
  copiesTotal: number;
  copiesAvailable: number;
  publisher: Publisher;
  authors: Author[];
  genres: Genre[];
}

export type Author = {
  id: number;
  fullName: string;
  birthDate: string;
}

export type Genre = {
  id: number;
  name: string;
}

export type Publisher = {
  id: number;
  name: string;
  establishedYear: number;
}

export type BorrowRecord = {
  id: number;
  bookId: number;
  borrowerId: number;
  borrowedAt: string;
  returnedAt: string | null;
  book: Book;
  borrower: User;
}

export type User = {
  id: number;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export const booksApi = {
  getAll: (params?: { page?: number; limit?: number; sortBy?: string; order?: string }) =>
    apiClient.get('/books', { params }).then(res => res.data),

  getById: (id: number) =>
    apiClient.get(`/books/${id}`).then(res => res.data),

  create: (data: any) =>
    apiClient.post('/books', data).then(res => res.data),

  getBorrowHistory: (id: number) =>
    apiClient.get(`/books/${id}/history`).then(res => res.data),
};

export const userApi = {
  getBorrowHistory: (userId: number) =>
    apiClient.get(`/users/${userId}/borrows`).then(res => res.data),
};

export const authorsApi = {
  getAll: () => apiClient.get('/authors').then(res => res.data),
  getById: (id: number) => apiClient.get(`/authors/${id}`).then(res => res.data),
  create: (data: any) => apiClient.post('/authors', data).then(res => res.data),
  getBooks: (id: number) => apiClient.get(`/authors/${id}/books`).then(res => res.data),
};

export const genresApi = {
  getAll: () => apiClient.get('/genres').then(res => res.data),
  create: (name: string) => apiClient.post('/genres', { name }).then(res => res.data),
};

export const publishersApi = {
  getAll: () => apiClient.get('/publishers').then(res => res.data),
  create: (data: { name: string; establishedYear: number }) =>
    apiClient.post('/publishers', data).then(res => res.data),
};

export const borrowApi = {
  borrow: (data: { bookId: number; borrowerId: number }) =>
    apiClient.post('/borrow', data).then(res => res.data),

  return: (data: { bookId: number; borrowerId: number }) =>
    apiClient.post('/return', data).then(res => res.data),
}; 