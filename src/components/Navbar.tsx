import { Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext.tsx';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const { cartCount, setCartOpen, activeTable } = useRestaurant();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (path: string) => {
    setMobileMenuOpen(false);
    if (path.startsWith('/#')) {
      const hash = path.slice(1);
      if (currentPath !== '/') {
        onNavigate('/');
        setTimeout(() => {
          document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    onNavigate(path);
  };

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled || currentPath !== '/'
          ? 'border-b border-[var(--border)] bg-[oklch(16.5%_0.008_45/0.94)] backdrop-blur-md'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('/');
          }}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--primary)] rounded-lg"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--primary)]/60 bg-[var(--secondary)] font-display text-base font-bold text-[var(--primary)]">
            SS
          </span>
          <span className="font-display text-xl font-semibold tracking-wide text-[var(--foreground)] whitespace-nowrap shrink-0">
            Swad Sangwari
          </span>
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          className="hidden items-center gap-6 lg:flex"
          aria-label="Main navigation"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/');
            }}
            data-active={currentPath === '/'}
            className="nav-link"
          >
            Home
          </a>
          <a
            href={activeTable ? `/menu?table=${activeTable.id}` : '/menu'}
            onClick={(e) => {
              e.preventDefault();
              handleLink(activeTable ? `/menu?table=${activeTable.id}` : '/menu');
            }}
            data-active={currentPath.startsWith('/menu')}
            className="nav-link"
          >
            Menu
          </a>
          <a
            href="/#about"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/#about');
            }}
            className="nav-link"
          >
            About
          </a>
          <a
            href="/#visit"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/#visit');
            }}
            className="nav-link"
          >
            Visit
          </a>
          <a href="tel:+918103777209" className="nav-link">
            +91 81037 77209
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="btn-gold-sm relative min-h-[40px]"
            aria-label={`Open cart, ${cartCount} items`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="ml-0.5 rounded-full bg-[var(--secondary)] px-1.5 py-0.2 text-xs font-bold text-[var(--foreground)] tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-full border border-[var(--border)] text-[var(--foreground)] lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--background)] px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/');
              }}
              className="py-1.5 text-sm font-medium text-[var(--foreground)]"
            >
              Home
            </a>
            <a
              href={activeTable ? `/menu?table=${activeTable.id}` : '/menu'}
              onClick={(e) => {
                e.preventDefault();
                handleLink(activeTable ? `/menu?table=${activeTable.id}` : '/menu');
              }}
              className="py-1.5 text-sm font-medium text-[var(--foreground)]"
            >
              Full Menu
            </a>
            <a
              href="/#about"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/#about');
              }}
              className="py-1.5 text-sm font-medium text-[var(--foreground)]"
            >
              About
            </a>
            <a
              href="/#visit"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/#visit');
              }}
              className="py-1.5 text-sm font-medium text-[var(--foreground)]"
            >
              Visit Us
            </a>
            <a
              href="tel:+918103777209"
              className="py-1.5 text-sm font-medium text-[var(--primary)]"
            >
              Call +91 81037 77209
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
