import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { useAuth } from '../AuthProvider';

const navLinks = [
  { to: '/', label: 'Книги' },
  { to: '/borrow', label: 'Заимствовать/Вернуть', auth: true },
  { to: '/history', label: 'Мои заимствования', auth: true },
];

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();
  const isAuthenticated = !!token;
  const isAdmin = user?.role === 'ADMIN';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="border-b bg-background sticky top-0 z-40">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="text-xl font-bold tracking-tight text-primary">
          Библиотека
        </Link>
        <div className="flex items-center gap-2">
          {navLinks
            .filter(link => !link.auth || (link.auth && isAuthenticated))
            .map(link => (
              <Button
                key={link.to}
                asChild
                variant={location.pathname === link.to ? 'default' : 'ghost'}
                className={cn('rounded-md px-4', location.pathname === link.to && 'font-bold')}
              >
                <Link to={link.to}>{link.label}</Link>
              </Button>
            ))}

          {isAdmin && (
            <Button
              key="/admin"
              asChild
              variant={location.pathname === '/admin' ? 'default' : 'ghost'}
              className={cn('rounded-md px-4', location.pathname === '/admin' && 'font-bold')}
            >
              <Link to="/admin">Админ</Link>
            </Button>
          )}

          {isAuthenticated ? (
            <Button onClick={handleLogout} variant="outline" className="rounded-md px-4">
              Выйти
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button asChild variant="default" className="rounded-md px-4">
                <Link to="/login">Войти</Link>
              </Button>
              <Button asChild variant="outline" className="rounded-md px-4">
                <Link to="/register">Регистрация</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
