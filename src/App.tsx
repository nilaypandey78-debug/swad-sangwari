import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ScrollProgressBar } from './components/ScrollProgressBar.tsx';
import { scrollToTarget, SmoothScroll } from './components/SmoothScroll.tsx';
import { WelcomeSplash } from './components/WelcomeSplash.tsx';
import { RestaurantProvider, useRestaurant } from './context/RestaurantContext.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { MenuPage } from './pages/MenuPage.tsx';

const RAW_BASE = import.meta.env.BASE_URL || '/';
const BASE_PREFIX = RAW_BASE === '/' ? '' : RAW_BASE.replace(/\/+$/, '');

function stripBase(pathname: string): string {
  if (BASE_PREFIX && pathname.startsWith(BASE_PREFIX)) {
    const rest = pathname.slice(BASE_PREFIX.length);
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  return pathname || '/';
}

function withBase(path: string): string {
  if (!BASE_PREFIX) return path;
  if (path === '/') return `${BASE_PREFIX}/`;
  return `${BASE_PREFIX}${path.startsWith('/') ? path : `/${path}`}`;
}

function getLocationState() {
  const url = new URL(window.location.href);
  return {
    pathname: stripBase(url.pathname),
    hash: url.hash,
    category: url.searchParams.get('category'),
    table: url.searchParams.get('table'),
  };
}

function AppShell() {
  const { setActiveTableId, isCartOpen } = useRestaurant();
  const [loc, setLoc] = useState(getLocationState);
  const [showWelcome, setShowWelcome] = useState(true);

  const tableMatch = loc.pathname.match(/^\/table\/([^/]+)$/i);
  const resolvedTableParam = loc.table || tableMatch?.[1] || null;
  const isMenuRoute =
    loc.pathname.startsWith('/menu') ||
    loc.pathname.endsWith('/menu') ||
    loc.pathname.endsWith('/menu/') ||
    loc.hash.startsWith('#/menu') ||
    Boolean(tableMatch) ||
    Boolean(loc.table);

  const navigate = useCallback((path: string) => {
    if (
      path.startsWith('/staff') ||
      path.startsWith('/admin') ||
      path.startsWith('/waiter')
    ) {
      window.location.href = withBase(path);
      return;
    }
    window.history.pushState({}, '', withBase(path));
    const next = getLocationState();
    setLoc(next);
    scrollToTarget(0);
  }, []);

  useEffect(() => {
    const onPop = () => setLoc(getLocationState());
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, []);

  // Support /table/T1 or ?table=T1 direct QR landing URLs
  useEffect(() => {
    const match = loc.pathname.match(/^\/table\/([^/]+)$/i);
    if (match?.[1]) {
      setActiveTableId(match[1]);
    } else if (loc.table) {
      setActiveTableId(loc.table);
    }
  }, [loc.pathname, loc.table, setActiveTableId]);

  const routeKey = isMenuRoute ? 'menu' : 'home';

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll paused={showWelcome || isCartOpen} routeKey={routeKey} />
      <WelcomeSplash
        visible={showWelcome}
        tableId={resolvedTableParam}
        onDismiss={() => setShowWelcome(false)}
      />

      <ScrollProgressBar />
      <Navbar currentPath={loc.pathname} onNavigate={navigate} />

      <AnimatePresence mode="wait">
        <motion.div
          key={routeKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          {isMenuRoute ? (
            <MenuPage
              initialCategory={loc.category}
              tableParam={resolvedTableParam}
              onNavigate={navigate}
            />
          ) : (
            <HomePage onNavigate={navigate} />
          )}
        </motion.div>
      </AnimatePresence>

      <CartDrawer onNavigate={navigate} />
    </MotionConfig>
  );
}

export default function App() {
  return (
    <RestaurantProvider>
      <AppShell />
    </RestaurantProvider>
  );
}
