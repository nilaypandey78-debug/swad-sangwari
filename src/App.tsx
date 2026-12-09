import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { WelcomeSplash } from './components/WelcomeSplash.tsx';
import { RestaurantProvider, useRestaurant } from './context/RestaurantContext.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { MenuPage } from './pages/MenuPage.tsx';

function getLocationState() {
  const url = new URL(window.location.href);
  return {
    pathname: url.pathname,
    category: url.searchParams.get('category'),
    table: url.searchParams.get('table'),
  };
}

function AppShell() {
  const { setActiveTableId } = useRestaurant();
  const [loc, setLoc] = useState(getLocationState);
  const [showWelcome, setShowWelcome] = useState(true);

  const tableMatch = loc.pathname.match(/^\/table\/([^/]+)$/i);
  const resolvedTableParam = loc.table || tableMatch?.[1] || null;
  const isMenuRoute = loc.pathname.startsWith('/menu') || Boolean(tableMatch);

  const navigate = useCallback((path: string) => {
    if (
      path.startsWith('/staff') ||
      path.startsWith('/admin') ||
      path.startsWith('/waiter')
    ) {
      window.location.href = path;
      return;
    }
    window.history.pushState({}, '', path);
    const next = getLocationState();
    setLoc(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPop = () => setLoc(getLocationState());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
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
      <WelcomeSplash
        visible={showWelcome}
        tableId={resolvedTableParam}
        onDismiss={() => setShowWelcome(false)}
      />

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
