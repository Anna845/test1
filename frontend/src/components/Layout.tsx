/**
 * Общий layout приложения: нижняя tab-панель с двумя разделами.
 * Показывается только после прохождения онбординга.
 */
import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

export const Layout: React.FC = () => {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    [
      'flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors',
      isActive ? 'text-brand-600' : 'text-gray-400',
    ].join(' ');

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 pb-20">
        <Outlet />
      </div>
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex z-10">
        <NavLink to="/" end className={linkClass}>
          <span className="text-xl">✨</span>
          <span>Рекомендации</span>
        </NavLink>
        <NavLink to="/profile" className={linkClass}>
          <span className="text-xl">👤</span>
          <span>Кабинет</span>
        </NavLink>
      </nav>
    </div>
  );
};