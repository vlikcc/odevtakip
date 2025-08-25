'use client';

import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const getNavigationItems = () => {
    if (!user) return [];

    switch (user.role) {
      case 'teacher':
        return [
          { href: '/dashboard', label: 'Dashboard' },
          { href: '/classes', label: 'Sınıflar' },
          { href: '/assignments', label: 'Ödevler' },
          { href: '/users', label: 'Kullanıcılar' },
          { href: '/reports', label: 'Raporlar' },
        ];
      case 'student':
        return [
          { href: '/dashboard', label: 'Dashboard' },
          { href: '/assignments', label: 'Ödevler' },
        ];
      case 'parent':
        return [
          { href: '/dashboard', label: 'Dashboard' },
          { href: '/assignments', label: 'Çocuk Ödevleri' },
          { href: '/acknowledgments', label: 'Onaylarım' },
        ];
      default:
        return [];
    }
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link
              href="/dashboard"
              className="text-xl font-bold text-blue-600 hover:text-blue-700 transition-colors"
            >
              Ödev Takip
            </Link>
          </div>

          {isAuthenticated && (
            <>
              <nav className="hidden md:flex space-x-8">
                {getNavigationItems().map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-700">
                  Merhaba, <span className="font-medium">{user.name}</span>
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Çıkış
                </button>
              </div>
            </>
          )}
        </div>

        {/* Mobile navigation */}
        {isAuthenticated && (
          <div className="md:hidden border-t border-gray-200 py-3">
            <nav className="flex flex-wrap gap-4">
              {getNavigationItems().map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};
