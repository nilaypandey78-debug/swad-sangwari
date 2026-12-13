import { Menu, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext.tsx';
import { scrollToTarget } from './SmoothScroll.tsx';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const { cartCount, setCartOpen, activeTable } = useRestaurant();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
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
        window.setTimeout(() => {
          scrollToTarget(hash);
        }, 220);
      } else {
        scrollToTarget(hash);
      }
      return;
    }
    onNavigate(path);
  };

  const isSolid = scrolled || currentPath !== '/';

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        isSolid
          ? 'border-b border-[var(--border)] bg-[oklch(15%_0.008_45/0.92)] shadow-[0_12px_32px_-16px_oklch(0%_0_0/0.75)] backdrop-blur-md'
          : 'border-b border-transparent bg-gradient-to-b from-[oklch(10%_0.008_40/0.72)] to-transparent'
      }`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 transition-all duration-300 sm:px-6 ${
          isSolid ? 'py-2.5' : 'py-4'
        }`}
      >
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('/');
          }}
          className="group flex items-center gap-3 whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
        >
          <motion.span
            whileHover={{ scale: 1.06 }}
            transition={{ duration: 0.2 }}
            className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 overflow-hidden rounded-full border border-[var(--primary)]/70 bg-[#191919] shadow-sm transition-colors group-hover:border-[var(--primary)]"
          >
            <img
              src="/assets/aistudio/Screenshot_2026-12-13_122017_976c9283.png"
              alt="Swad Sangwari brand crest"
              className="h-full w-full scale-[1.06] object-cover"
            />
          </motion.span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-xl font-semibold tracking-wide text-[var(--foreground)] whitespace-nowrap shrink-0">
              Swad Sangwari
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--primary)]/85 sm:block">
              Family Restaurant &amp; Sweets
            </span>
          </div>
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          className="hidden items-center gap-7 lg:flex"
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
            href="/#games"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/#games');
            }}
            className="nav-link"
          >
            Games
          </a>
          <a
            href="/#offers"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/#offers');
            }}
            className="nav-link"
          >
            Offers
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
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setCartOpen(true)}
            className="btn-gold-sm relative min-h-[40px]"
            aria-label={`Open cart, ${cartCount} items`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart</span>
            <AnimatePresence mode="popLayout">
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.55, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.55, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                  className="ml-0.5 rounded-full bg-[var(--secondary)] px-1.5 py-0.5 text-xs font-bold leading-none text-[var(--foreground)] tabular-nums"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-full border border-[var(--border)] bg-[var(--background)]/70 text-[var(--foreground)] backdrop-blur-sm lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-[var(--border)] bg-[var(--background)]/95 backdrop-blur-md lg:hidden"
          >
            <nav className="flex flex-col gap-3 px-4 py-4" aria-label="Mobile navigation">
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
                href="/#games"
                onClick={(e) => {
                  e.preventDefault();
                  handleLink('/#games');
                }}
                className="py-1.5 text-sm font-medium text-[var(--foreground)]"
              >
                Table Games
              </a>
              <a
                href="/#offers"
                onClick={(e) => {
                  e.preventDefault();
                  handleLink('/#offers');
                }}
                className="py-1.5 text-sm font-medium text-[var(--foreground)]"
              >
                Special Offers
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
                className="pt-2 border-t border-[var(--border)] text-sm font-medium text-[var(--primary)]"
              >
                Call +91 81037 77209
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
