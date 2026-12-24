import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ChevronDown,
  Clock,
  Flame,
  Gamepad2,
  MapPin,
  MessageCircle,
  Navigation,
  Percent,
  Phone,
  QrCode,
  Sparkles,
  Star,
  Utensils,
} from 'lucide-react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AdminPortalModal } from '../components/AdminPortalModal.tsx';
import { AnimatedCounter } from '../components/AnimatedCounter.tsx';
import { DishAddControl } from '../components/DishAddControl.tsx';
import { DishMedia } from '../components/DishMedia.tsx';
import { TableGamesLounge } from '../components/games/TableGamesLounge.tsx';
import { QrCodeGraphic } from '../components/QrCodeGraphic.tsx';
import { scrollToTarget } from '../components/SmoothScroll.tsx';
import { useRestaurant } from '../context/RestaurantContext.tsx';
import {
  ABOUT_DINING_IMAGE,
  HERO_IMAGE,
  OFFER_FEAST_IMAGE,
} from '../lib/dishImages.ts';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  onNavigate: (path: string) => void;
}

type ShowcaseTabId =
  | 'all'
  | 'indian'
  | 'pizza'
  | 'burgers'
  | 'desserts'
  | 'drinks';

const SHOWCASE_TABS: { id: ShowcaseTabId; label: string }[] = [
  { id: 'all', label: 'All Signatures' },
  { id: 'indian', label: 'Indian Food' },
  { id: 'pizza', label: 'Pizza' },
  { id: 'burgers', label: 'Burgers' },
  { id: 'desserts', label: 'Desserts' },
  { id: 'drinks', label: 'Drinks' },
];

const CURATED_SIGNATURE_IDS = [
  'vegetarian-curries-paneer-and-mixed-vegetables-paneer-butter-masala',
  'pizza-paneer-capsicum-pizza',
  'sandwiches-and-burgers-veg-cheese-burger',
  'south-indian-masala-dosa',
  'desserts-and-sweets-kesar-rasmalai-2-pcs',
  'shakes-kesar-pista-shake',
];

export function HomePage({ onNavigate }: HomePageProps) {
  const {
    categories,
    items,
    tables,
    setCartOpen,
    reviews,
    stats,
    submitReview,
  } = useRestaurant();
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);
  const [activeTab, setActiveTab] = useState<ShowcaseTabId>('all');
  const [showAllCategories, setShowAllCategories] = useState(false);

  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [revName, setRevName] = useState('');
  const [revLocality, setRevLocality] = useState('');
  const [revDish, setRevDish] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revQuote, setRevQuote] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revError, setRevError] = useState<string | null>(null);
  const [revSuccess, setRevSuccess] = useState(false);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevError(null);
    setRevSubmitting(true);
    try {
      await submitReview({
        name: revName,
        locality: revLocality,
        rating: revRating,
        dish: revDish,
        quote: revQuote,
      });
      setRevName('');
      setRevLocality('');
      setRevDish('');
      setRevRating(5);
      setRevQuote('');
      setRevSuccess(true);
      setReviewFormOpen(false);
      window.setTimeout(() => setRevSuccess(false), 5000);
    } catch (err) {
      setRevError(
        err instanceof Error ? err.message : 'Unable to save your review right now.'
      );
    } finally {
      setRevSubmitting(false);
    }
  };

  const heroTapCountRef = useRef(0);
  const heroTapTimerRef = useRef<number | null>(null);

  const handleSecretHeadingClick = () => {
    heroTapCountRef.current += 1;
    if (heroTapTimerRef.current !== null) {
      window.clearTimeout(heroTapTimerRef.current);
    }
    if (heroTapCountRef.current >= 3) {
      heroTapCountRef.current = 0;
      heroTapTimerRef.current = null;
      setShowAdminPinModal(true);
      return;
    }
    heroTapTimerRef.current = window.setTimeout(() => {
      heroTapCountRef.current = 0;
      heroTapTimerRef.current = null;
    }, 1400);
  };

  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const aboutSectionRef = useRef<HTMLElement | null>(null);
  const aboutImgRef = useRef<HTMLImageElement | null>(null);
  const offersSectionRef = useRef<HTMLElement | null>(null);
  const offerImgRef = useRef<HTMLImageElement | null>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroContentY = useTransform(heroScroll, [0, 1], [0, -32]);
  const heroContentOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.18]);
  const scrollCueOpacity = useTransform(heroScroll, [0, 0.18], [1, 0]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (heroRef.current && heroImgRef.current) {
        gsap.fromTo(
          heroImgRef.current,
          { scale: 1.03, yPercent: 0 },
          {
            scale: 1.12,
            yPercent: 15,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      if (aboutSectionRef.current && aboutImgRef.current) {
        gsap.fromTo(
          aboutImgRef.current,
          { scale: 1.12, yPercent: -6 },
          {
            scale: 1.0,
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: aboutSectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      if (offersSectionRef.current && offerImgRef.current) {
        gsap.fromTo(
          offerImgRef.current,
          { scale: 1.14, yPercent: -7 },
          {
            scale: 1.02,
            yPercent: 7,
            ease: 'none',
            scrollTrigger: {
              trigger: offersSectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const showcaseItems = useMemo(() => {
    const itemById = new Map(items.map((it) => [it.id, it]));

    if (activeTab === 'all') {
      const curated = CURATED_SIGNATURE_IDS.map((id) => itemById.get(id)).filter(
        (v): v is NonNullable<typeof v> => Boolean(v)
      );
      if (curated.length >= 6) return curated;
      return items.filter((it) => it.popular).slice(0, 6);
    }

    if (activeTab === 'pizza') {
      const pizzas = items.filter((it) => it.categoryId === 'pizza');
      return pizzas
        .sort((a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)))
        .slice(0, 6);
    }

    if (activeTab === 'burgers') {
      const list = items.filter(
        (it) => it.categoryId === 'sandwiches-and-burgers'
      );
      return list
        .sort((a, b) => {
          const aBurger = a.name.toLowerCase().includes('burger') ? 1 : 0;
          const bBurger = b.name.toLowerCase().includes('burger') ? 1 : 0;
          return bBurger - aBurger;
        })
        .slice(0, 6);
    }

    if (activeTab === 'desserts') {
      return items
        .filter((it) => it.categoryId === 'desserts-and-sweets')
        .slice(0, 6);
    }

    if (activeTab === 'drinks') {
      const drinks = items.filter(
        (it) => it.categoryId === 'shakes' || it.categoryId === 'beverages'
      );
      return drinks
        .sort((a, b) => {
          const aShake = a.categoryId === 'shakes' ? 1 : 0;
          const bShake = b.categoryId === 'shakes' ? 1 : 0;
          return bShake - aShake;
        })
        .slice(0, 6);
    }

    // 'indian'
    const indianCats = new Set([
      'south-indian',
      'tandoori',
      'thali',
      'rice',
      'dal',
    ]);
    const indian = items.filter(
      (it) =>
        it.categoryId.startsWith('vegetarian-curries') ||
        indianCats.has(it.categoryId)
    );
    return indian
      .sort((a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)))
      .slice(0, 6);
  }, [items, activeTab]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(item.categoryId, (map.get(item.categoryId) || 0) + 1);
    }
    return map;
  }, [items]);

  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, 8);

  const sampleTable = tables[0];
  const sampleQrUrl =
    typeof window !== 'undefined' && sampleTable
      ? `${window.location.origin}/menu?table=${sampleTable.id}`
      : 'https://swadsangwari.local/menu?table=T1';

  return (
    <div ref={pageRef} className="min-h-screen overflow-x-clip">
      {/* 1. HERO SECTION */}
      <section
        ref={heroRef}
        className="relative flex min-h-[100svh] items-center overflow-hidden"
      >
        <img
          ref={heroImgRef}
          src={HERO_IMAGE}
          alt="A spread of paneer butter masala, biryani, naan and saffron sweets"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
        />
        <div
          className="absolute inset-0"
          style={{ background: 'var(--gradient-hero)' }}
        />

        {/* Subtle Floating Botanical & Culinary Brass Line-Art Accents */}
        <motion.div
          aria-hidden="true"
          animate={{ y: [-8, 8, -8], rotate: [0, 3, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute top-28 right-8 hidden opacity-20 lg:block"
        >
          <svg
            width="112"
            height="112"
            viewBox="0 0 112 112"
            fill="none"
            className="text-[var(--primary)]"
          >
            <circle
              cx="56"
              cy="56"
              r="50"
              stroke="currentColor"
              strokeWidth="0.8"
              strokeDasharray="4 6"
            />
            <path
              d="M56 18C63 32 63 48 56 56C49 48 49 32 56 18Z"
              stroke="currentColor"
              strokeWidth="1"
            />
            <path
              d="M56 94C63 80 63 64 56 56C49 64 49 80 56 94Z"
              stroke="currentColor"
              strokeWidth="1"
            />
            <path
              d="M18 56C32 49 48 49 56 56C48 63 32 63 18 56Z"
              stroke="currentColor"
              strokeWidth="1"
            />
            <path
              d="M94 56C80 49 64 49 56 56C64 63 80 63 94 56Z"
              stroke="currentColor"
              strokeWidth="1"
            />
            <circle cx="56" cy="56" r="5" fill="currentColor" fillOpacity="0.6" />
          </svg>
        </motion.div>

        <motion.div
          aria-hidden="true"
          animate={{ y: [6, -10, 6], rotate: [0, -4, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute bottom-24 right-[18%] hidden opacity-15 md:block"
        >
          <svg
            width="68"
            height="68"
            viewBox="0 0 68 68"
            fill="none"
            className="text-[var(--primary)]"
          >
            <path
              d="M34 8C42 20 56 26 56 42C56 54 46 60 34 60C22 60 12 54 12 42C12 26 26 20 34 8Z"
              stroke="currentColor"
              strokeWidth="1.1"
            />
            <path d="M34 16V56" stroke="currentColor" strokeWidth="0.9" />
            <path
              d="M34 32L44 24M34 42L24 34"
              stroke="currentColor"
              strokeWidth="0.9"
            />
          </svg>
        </motion.div>

        <motion.div
          style={{ y: heroContentY, opacity: heroContentOpacity }}
          className="relative mx-auto w-full max-w-7xl px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20"
        >
          <div className="max-w-3xl space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-3.5"
            >
              <span className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[var(--primary)]/75 bg-[#191919] shadow-md">
                <img
                  src="/assets/aistudio/Screenshot_2026-12-13_122017_976c9283.png"
                  alt="Swad Sangwari brand crest"
                  className="h-full w-full scale-[1.06] object-cover"
                />
              </span>
              <p className="text-sm font-medium tracking-wide text-[var(--primary)]">
                स्वाद संगवारी <span aria-hidden="true">·</span> Swad Sangwari{' '}
                <span aria-hidden="true">·</span> Nava Raipur
              </p>
            </motion.div>

            {/* Secret triple-click on Hero H1 opens Admin/Staff PIN modal (PIN 1234) */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onClick={handleSecretHeadingClick}
              className="select-none font-display text-5xl font-semibold leading-[1.02] tracking-tight text-[var(--foreground)] text-balance sm:text-7xl lg:text-[5.25rem]"
            >
              Taste the{' '}
              <span className="italic text-[var(--primary)]">Difference.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl text-base leading-relaxed text-[var(--foreground)]/88 sm:text-lg"
            >
              Pure vegetarian family dining crafted with slow-simmered Indian
              spices, wood-fired pizzas, gourmet burgers, saffron sweets, and
              handcrafted shakes in Sector 28, Nava Raipur.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
            >
              <button
                type="button"
                onClick={() => onNavigate('/menu')}
                className="btn-gold w-full sm:w-auto"
              >
                <span>Order Now</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToTarget('#menu-showcase')}
                className="btn-ghost-gold w-full sm:w-auto"
              >
                <span>Explore Menu</span>
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.44 }}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-sm text-[var(--muted-foreground)]"
            >
              <span className="inline-flex items-center gap-2 text-[var(--foreground)]/90">
                <span className="veg-mark" aria-hidden="true">
                  <span />
                </span>
                100% Pure Vegetarian
              </span>
              <span aria-hidden="true" className="text-[var(--primary)]/50">
                ·
              </span>
              <span className="text-[var(--foreground)]/90">
                Open Daily Till 10:00 PM
              </span>
              <span aria-hidden="true" className="text-[var(--primary)]/50">
                ·
              </span>
              <span className="text-[var(--foreground)]/90">
                Self Pickup &amp; Table QR
              </span>
            </motion.div>
          </div>
        </motion.div>

        <motion.button
          type="button"
          onClick={() => scrollToTarget('#stats-band')}
          style={{ opacity: scrollCueOpacity }}
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--primary)]/90 hover:text-[var(--primary)] sm:inline-flex"
          aria-label="Scroll down to explore highlights"
        >
          <span>Scroll</span>
          <ChevronDown className="h-4 w-4" />
        </motion.button>
      </section>

      {/* 2. ANIMATED METRICS BAR */}
      <section
        id="stats-band"
        className="border-y border-[var(--border)] bg-[var(--card)]/75"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-12 sm:px-6 lg:grid-cols-4">
          {[
            {
              value: stats.ordersServed,
              suffix: '+',
              label: 'Fresh Orders Served',
              sub: 'Dine-in, QR table & takeaway',
            },
            {
              value: stats.totalReviews,
              suffix: '+',
              label: 'Customer Reviews',
              sub: 'Across Nava Raipur families',
            },
            {
              value: stats.averageRating,
              decimals: 1,
              suffix: ' ★',
              label: 'Dining Rating',
              sub: 'Consistency & hospitality',
            },
            {
              value: items.length || 377,
              suffix: '+',
              label: 'Pure Veg Dishes',
              sub: 'Indian, Pizza, Burgers & Sweets',
            },
          ].map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="border-l border-[var(--primary)]/25 pl-4 first:border-l-0 first:pl-0 sm:first:border-l sm:first:pl-4"
            >
              <p className="font-display text-4xl font-semibold text-[var(--primary)] sm:text-5xl">
                <AnimatedCounter
                  target={stat.value}
                  decimals={stat.decimals ?? 0}
                  suffix={stat.suffix}
                />
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--foreground)]">
                {stat.label}
              </p>
              <p className="text-xs text-[var(--muted-foreground)]">
                {stat.sub}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. FOOD MENU SHOWCASE WITH CATEGORY TABS */}
      <section id="menu-showcase" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
              Curated kitchen favourites
            </p>
            <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Signature Food Menu
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
            role="tablist"
            aria-label="Filter signature menu by cuisine"
          >
            {SHOWCASE_TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-all duration-200 whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-gold)]'
                      : 'border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50 hover:text-[var(--foreground)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {showcaseItems.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.42,
                  delay: Math.min(idx * 0.05, 0.25),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--primary)]/45 hover:shadow-[var(--shadow-card)] ${
                  !item.available ? 'opacity-75' : ''
                }`}
              >
                <DishMedia
                  dishId={item.id}
                  categoryId={item.categoryId}
                  dishName={item.name}
                  className="aspect-[4/3] w-full"
                />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                      <span className="veg-mark" aria-hidden="true">
                        <span />
                      </span>
                      <span className="truncate">{item.categoryName}</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-[var(--foreground)] transition-colors group-hover:text-[var(--primary)]">
                      {item.name}
                    </h3>
                    {item.description && (
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex flex-col gap-3 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-end sm:justify-between">
                    <span className="font-display text-2xl font-semibold text-[var(--primary)] tabular-nums">
                      {item.prices.map((p) => `₹${p}`).join(' / ')}
                    </span>
                    <DishAddControl item={item} />
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Full Category Index Strip */}
        <div className="mt-14 rounded-2xl border border-[var(--border)] bg-[var(--card)]/55 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-2xl font-semibold sm:text-3xl">
                Explore All {categories.length} Kitchen Categories
              </h3>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                Jump straight to any section on our interactive digital menu.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {categories.length > 8 && (
                <button
                  type="button"
                  onClick={() => setShowAllCategories((v) => !v)}
                  className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)] hover:text-[var(--primary)]"
                >
                  {showAllCategories
                    ? 'Show Fewer'
                    : `Show All ${categories.length}`}
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('/menu')}
                className="btn-gold-sm"
              >
                <span>Open Full Menu ({items.length})</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {visibleCategories.map((cat) => {
              const count = categoryCounts.get(cat.id) || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    onNavigate(`/menu?category=${encodeURIComponent(cat.id)}`)
                  }
                  className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--primary)]/60"
                >
                  <span className="truncate text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--primary)]">
                    {cat.name}
                  </span>
                  <span className="text-xs text-[var(--muted-foreground)] whitespace-nowrap shrink-0 tabular-nums">
                    {count} →
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. SPLIT-SCREEN ABOUT SECTION (Warm Cream Architectural Band) */}
      <section
        id="about"
        ref={aboutSectionRef}
        className="bg-[var(--cream)] text-[var(--cream-foreground)] overflow-x-clip"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            {/* Split-Screen Editorial Interior Photo */}
            <motion.div
              initial={{ opacity: 0, x: -28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-black/10 shadow-[0_28px_60px_-24px_rgba(30,18,8,0.45)]">
                <img
                  ref={aboutImgRef}
                  src={ABOUT_DINING_IMAGE}
                  alt="Warm candlelit family dining hall at Swad Sangwari"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover will-change-transform"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-[#fdf9f2]">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
                      Since 2019 · Nawagaon
                    </p>
                    <p className="font-display text-2xl font-semibold">
                      Warm brass &amp; family hospitality
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Split-Screen Story & Features */}
            <motion.div
              initial={{ opacity: 0, x: 28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--secondary)]">
                  Our story
                </p>
                <h2 className="mt-2 font-display text-4xl font-semibold leading-tight text-balance sm:text-5xl">
                  A family table crafted for every generation
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[var(--cream-muted)]">
                  Nestled at Balak Chowk in Sector 28 Mini Market,{' '}
                  <strong className="font-semibold text-[var(--cream-foreground)]">
                    Swad Sangwari – Family Restaurant &amp; Sweets
                  </strong>{' '}
                  brings together slow-simmered North Indian gravies, crisp
                  South Indian dosas, wood-fired pizzas, Indo-Chinese woks, and
                  handmade saffron sweets under one calm, welcoming roof.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  {
                    title: '100% Pure Vegetarian',
                    body: 'Dedicated veg kitchen with fresh Jain and no-onion-garlic preparation on request.',
                  },
                  {
                    title: 'Multi-Cuisine Mastery',
                    body: 'Indian curries, tandoor kababs, pizzas, burgers, dosas & cold shakes.',
                  },
                  {
                    title: 'Handcrafted Sweets',
                    body: 'Warm gulab jamun, saffron rasmalai, and festive mithai made daily.',
                  },
                  {
                    title: 'Instant Table QR',
                    body: 'Scan at your table to browse dishes with live kitchen status.',
                  },
                ].map((feature, idx) => (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.4,
                      delay: idx * 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="rounded-xl border border-black/10 bg-white/75 p-4 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <h3 className="font-display text-xl font-semibold">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--cream-muted)]">
                      {feature.body}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 5. SPECIAL OFFERS & PROMOTIONAL BANNER */}
      <section
        id="offers"
        ref={offersSectionRef}
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6"
      >
        <div className="relative overflow-hidden rounded-3xl border border-[var(--primary)]/30 bg-[var(--card)]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative min-h-[280px] overflow-hidden lg:col-span-5 lg:min-h-[420px]">
              <img
                ref={offerImgRef}
                src={OFFER_FEAST_IMAGE}
                alt="Royal Indian vegetarian family feast platter with naan, curries and sweets"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover will-change-transform"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--card)] via-black/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[var(--card)]" />
            </div>

            <div className="relative z-10 flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
                  <Flame className="h-4 w-4" />
                  <span>Seasonal Dining Privileges</span>
                </div>
                <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                  Special Family Offers
                </h2>
                <p className="mt-2 max-w-xl text-sm text-[var(--muted-foreground)]">
                  Celebrate evenings in Nava Raipur with curated family feast
                  savings, student &amp; weekday thali offers, and wood-fired
                  pizza + shake pairings.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  {
                    pct: 20,
                    suffix: '% OFF',
                    title: 'Weekend Family Feast',
                    desc: 'On dine-in family orders above ₹999 (Fri–Sun).',
                    category: 'thali',
                    cta: 'Explore Thalis',
                  },
                  {
                    pct: 15,
                    suffix: '% OFF',
                    title: 'Student & Lunch Combo',
                    desc: 'Flat weekday savings on Student & Special Thalis.',
                    category: 'thali',
                    cta: 'Order Lunch',
                  },
                  {
                    pct: 49,
                    prefix: '₹',
                    suffix: ' Sweet',
                    title: 'Pizza & Shake Pairing',
                    desc: 'Add warm Gulab Jamun with any Pizza + Shake order.',
                    category: 'pizza',
                    cta: 'Browse Pizzas',
                  },
                ].map((offer, idx) => (
                  <motion.div
                    key={offer.title}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group flex flex-col justify-between rounded-2xl border border-[var(--primary)]/25 bg-[var(--background)]/85 p-5 transition-colors hover:border-[var(--primary)]/60"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-3xl font-bold text-[var(--primary)]">
                          <AnimatedCounter
                            target={offer.pct}
                            prefix={offer.prefix ?? ''}
                            suffix={offer.suffix}
                            formatLocale={false}
                          />
                        </span>
                        <Percent className="h-4 w-4 text-[var(--primary)]/60" />
                      </div>
                      <h3 className="mt-2 font-display text-xl font-semibold text-[var(--foreground)]">
                        {offer.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                        {offer.desc}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(
                          `/menu?category=${encodeURIComponent(offer.category)}`
                        )
                      }
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] group-hover:underline"
                    >
                      <span>{offer.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5B. TABLE GAMES LOUNGE (Boredom Buster While Food Is Prepared) */}
      <section id="games" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
              <Gamepad2 className="h-4 w-4" />
              <span>Wait-Time Entertainment</span>
            </div>
            <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Table Games Lounge
            </h2>
          </div>
          <p className="max-w-md text-sm text-[var(--muted-foreground)]">
            Waiting at your table or craving quick fun? Catch hot snacks,
            solve spice memory pairs, or challenge Chef Bot and friends.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <TableGamesLounge />
        </motion.div>
      </section>

      {/* 6. CUSTOMER REVIEWS & LIVE TABLE QR ORDERING */}
      <section
        id="reviews"
        className="border-y border-[var(--border)] bg-[var(--card)]/45"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
                Guest voices
              </p>
              <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                Loved by Nava Raipur Families
              </h2>
            </motion.div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--muted-foreground)]">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5 text-[var(--primary)]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <span className="font-semibold text-[var(--foreground)] tabular-nums">
                  {stats.averageRating.toFixed(1)} / 5
                </span>
                <span className="tabular-nums">
                  from {stats.totalReviews.toLocaleString('en-IN')}+ reviews
                </span>
              </div>

              <button
                type="button"
                onClick={() => setReviewFormOpen((v) => !v)}
                className="rounded-xl border border-[var(--primary)]/50 bg-[var(--background)] px-3.5 py-2 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors whitespace-nowrap"
              >
                {reviewFormOpen ? 'Close Form' : 'Write a Review'}
              </button>
            </div>
          </div>

          {revSuccess && (
            <div className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-4 py-3 text-sm font-medium text-emerald-300">
              Thank you! Your review is live on Swad Sangwari.
            </div>
          )}

          <AnimatePresence>
            {reviewFormOpen && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24 }}
                onSubmit={handleReviewSubmit}
                className="mt-6 overflow-hidden rounded-2xl border border-[var(--primary)]/35 bg-[var(--background)] p-5 sm:p-6 space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={48}
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="e.g. Rohan Sharma"
                      className="field py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                      Locality or Table
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={revLocality}
                      onChange={(e) => setRevLocality(e.target.value)}
                      placeholder="e.g. Sector 28 / Table 4"
                      className="field py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                      Favourite Dish Tried
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={revDish}
                      onChange={(e) => setRevDish(e.target.value)}
                      placeholder="e.g. Paneer Butter Masala"
                      className="field py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-[var(--muted-foreground)]">
                      Your Rating:
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRevRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="p-1 text-[var(--primary)]"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= revRating
                                ? 'fill-current'
                                : 'opacity-30'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                    Share your dining experience
                  </label>
                  <textarea
                    rows={2}
                    required
                    minLength={8}
                    maxLength={320}
                    value={revQuote}
                    onChange={(e) => setRevQuote(e.target.value)}
                    placeholder="How were the dishes, sweets, or table service?"
                    className="field py-2 text-sm"
                  />
                </div>

                {revError && (
                  <p className="text-xs text-rose-400">{revError}</p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={revSubmitting}
                    className="btn-gold-sm px-6 py-2.5"
                  >
                    {revSubmitting ? 'Posting…' : 'Post Review'}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* 3 Latest Live Guest Testimonial Cards */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:col-span-8">
              {reviews.slice(0, 3).map((review, idx) => (
                <motion.article
                  key={review.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div
                      className="flex items-center gap-1 text-[var(--primary)]"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-[var(--foreground)]/90">
                      &ldquo;{review.quote}&rdquo;
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[var(--border)] pt-4">
                    <p className="font-display text-lg font-semibold text-[var(--foreground)]">
                      {review.name}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {review.locality}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[var(--primary)]">
                      Ordered: {review.dish}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>

            {/* Interactive Table QR Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-4"
            >
              <div className="flex h-full flex-col justify-between rounded-2xl border border-[var(--primary)]/30 bg-[var(--card)] p-6 text-center space-y-4">
                <div className="inline-flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
                  <QrCode className="h-4 w-4" />
                  <span>Instant Table QR Ordering</span>
                </div>

                <div className="mx-auto w-fit rounded-2xl border border-[var(--border)] bg-[#fdf9f2] p-3">
                  <QrCodeGraphic value={sampleQrUrl} size={146} />
                </div>

                <div className="space-y-1">
                  <h3 className="font-display text-2xl font-semibold">
                    Scan at Your Table
                  </h3>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Select any table to preview live kitchen ordering directly
                    from your seat.
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  {tables.slice(0, 4).map((tbl) => (
                    <button
                      key={tbl.id}
                      type="button"
                      onClick={() => onNavigate(`/menu?table=${tbl.id}`)}
                      className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)] whitespace-nowrap"
                    >
                      {tbl.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 7. CONTACT, GOOGLE MAPS & WHATSAPP ORDERING */}
      <section id="visit" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
                Visit or order direct
              </p>
              <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                Location, Hours &amp; WhatsApp
              </h2>
            </div>

            <div className="space-y-4 text-sm text-[var(--muted-foreground)]">
              <p className="flex items-start gap-3 text-base text-[var(--foreground)]">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-[var(--primary)]" />
                <span>
                  Sector 28, Mini Market, Balak Chowk, Nawagaon, Atal Nagar–Nava
                  Raipur, Chhattisgarh 492018
                </span>
              </p>
              <p className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" />
                <span>
                  <strong className="text-[var(--foreground)]">
                    Open Daily: 11:00 AM – 10:00 PM
                  </strong>{' '}
                  · Walk-in family dining &amp; express takeaway
                </span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-[var(--primary)]" />
                <a
                  href="tel:+918103777209"
                  className="font-semibold text-[var(--foreground)] hover:text-[var(--primary)]"
                >
                  +91 81037 77209
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Utensils className="h-5 w-5 shrink-0 text-[var(--primary)]" />
                <span>
                  Pure Vegetarian Family Kitchen · ₹150–₹400 per person
                </span>
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
              <a
                href="https://wa.me/918103777209?text=Namaste%20Swad%20Sangwari!%20I%20would%20like%20to%20place%20an%20order."
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold w-full sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Order on WhatsApp</span>
              </a>
              <a
                href="https://maps.google.com/?q=Sector+28+Mini+Market+Balak+Chowk+Nawagaon+Nava+Raipur+Chhattisgarh+492018"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost-gold w-full sm:w-auto"
              >
                <Navigation className="h-4 w-4" />
                <span>Get Directions</span>
              </a>
            </div>
          </motion.div>

          {/* Embedded Google Maps Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-[var(--primary)]" />
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--foreground)]">
                    Balak Chowk · Sector 28, Nava Raipur
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="text-xs font-semibold text-[var(--primary)] hover:underline"
                >
                  Open Cart →
                </button>
              </div>
              <div className="aspect-[16/10] w-full bg-[var(--background)]">
                <iframe
                  title="Swad Sangwari Restaurant Google Map"
                  src="https://maps.google.com/maps?q=Sector%2028%20Mini%20Market%20Balak%20Chowk%20Nawagaon%20Nava%20Raipur%20Chhattisgarh%20492018&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0 grayscale-[20%] contrast-[1.04]"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FOOTER (Public customer links only — no Staff Portal link exposed) */}
      <motion.footer
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="border-t border-[var(--border)] bg-[var(--card)]/50"
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div className="space-y-3 md:col-span-2">
              <div className="flex items-center gap-3">
                <span className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[var(--primary)]/65 bg-[#191919] shadow-sm">
                  <img
                    src="/assets/aistudio/Screenshot_2026-12-13_122017_976c9283.png"
                    alt="Swad Sangwari brand crest"
                    className="h-full w-full scale-[1.06] object-cover"
                  />
                </span>
                <div>
                  <p className="font-display text-xl font-semibold">
                    Swad Sangwari
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--primary)]">
                    Family Restaurant &amp; Sweets
                  </p>
                </div>
              </div>
              <p className="max-w-md text-sm text-[var(--muted-foreground)]">
                Pure vegetarian family dining in Nava Raipur — Indian classics,
                wood-fired pizzas, burgers, dosas, sweets and crafted shakes.
              </p>

              {/* Social Links */}
              <div className="flex items-center gap-3 pt-2">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
                <a
                  href="https://wa.me/918103777209"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="space-y-2 text-sm text-[var(--muted-foreground)]">
              <p className="font-semibold text-[var(--foreground)]">
                Contact &amp; Hours
              </p>
              <p>
                <a href="tel:+918103777209" className="hover:text-[var(--primary)]">
                  +91 81037 77209
                </a>
              </p>
              <p>
                <a
                  href="https://wa.me/918103777209"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--primary)]"
                >
                  WhatsApp Ordering
                </a>
              </p>
              <p className="text-xs leading-relaxed">
                Sector 28, Mini Market, Balak Chowk, Nawagaon, Atal Nagar–Nava
                Raipur, Chhattisgarh 492018
              </p>
              <p className="pt-1 text-xs font-medium text-[var(--primary)]">
                Open Daily · 11:00 AM – 10:00 PM
              </p>
            </div>

            <div className="space-y-2 text-sm text-[var(--muted-foreground)]">
              <p className="font-semibold text-[var(--foreground)]">Explore</p>
              <div className="flex flex-col items-start gap-1.5">
                <button
                  type="button"
                  onClick={() => onNavigate('/menu')}
                  className="hover:text-[var(--primary)]"
                >
                  Full Digital Menu
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/menu?table=T1')}
                  className="hover:text-[var(--primary)]"
                >
                  Table QR Ordering
                </button>
                <button
                  type="button"
                  onClick={() => scrollToTarget('#games')}
                  className="hover:text-[var(--primary)]"
                >
                  Table Games
                </button>
                <button
                  type="button"
                  onClick={() => scrollToTarget('#offers')}
                  className="hover:text-[var(--primary)]"
                >
                  Special Offers
                </button>
                <button
                  type="button"
                  onClick={() => scrollToTarget('#reviews')}
                  className="hover:text-[var(--primary)]"
                >
                  Guest Reviews
                </button>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted-foreground)]">
            <p>© 2026 Swad Sangwari – Family Restaurant &amp; Sweets.</p>
            <p>Sector 28, Nava Raipur · 100% Pure Vegetarian</p>
          </div>
        </div>
      </motion.footer>

      <AdminPortalModal
        open={showAdminPinModal}
        onClose={() => setShowAdminPinModal(false)}
      />
    </div>
  );
}
