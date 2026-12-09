import {
  ArrowRight,
  Clock,
  Lock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  QrCode,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo } from 'react';
import { DishAddControl } from '../components/DishAddControl.tsx';
import { DishMedia } from '../components/DishMedia.tsx';
import { QrCodeGraphic } from '../components/QrCodeGraphic.tsx';
import { useRestaurant } from '../context/RestaurantContext.tsx';
import { HERO_IMAGE } from '../lib/dishImages.ts';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { categories, items, tables, setCartOpen } = useRestaurant();

  const popularItems = useMemo(
    () => items.filter((item) => item.popular).slice(0, 7),
    [items]
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(item.categoryId, (map.get(item.categoryId) || 0) + 1);
    }
    return map;
  }, [items]);

  const sampleTable = tables[0];
  const sampleQrUrl =
    typeof window !== 'undefined' && sampleTable
      ? `${window.location.origin}/menu?table=${sampleTable.id}`
      : 'https://swadsangwari.local/menu?table=T1';

  return (
    <div className="min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="relative flex min-h-[100svh] items-center overflow-hidden">
        <motion.img
          src={HERO_IMAGE}
          alt="A spread of paneer butter masala, biryani, naan and dal makhani"
          referrerPolicy="no-referrer"
          initial={{ scale: 1.09, opacity: 0.7 }}
          animate={{ scale: 1.02, opacity: 1 }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ background: 'var(--gradient-hero)' }}
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 pt-28 pb-16 sm:px-6">
          <div className="max-w-3xl space-y-6">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm font-medium tracking-wide text-[var(--primary)]"
            >
              स्वाद संगवारी <span aria-hidden="true">·</span> Swad Sangwari{' '}
              <span aria-hidden="true">·</span> Nava Raipur
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-5xl font-semibold leading-[1.04] tracking-tight text-[var(--foreground)] text-balance sm:text-6xl lg:text-7xl"
            >
              Authentic Flavours.
              <br />
              Memorable Moments.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl text-base leading-relaxed text-[var(--foreground)]/85 sm:text-lg"
            >
              From comforting Indian classics to delicious street-food favourites,
              discover something for everyone. Pure vegetarian family dining in
              Sector 28, Nava Raipur.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <button
                type="button"
                onClick={() => onNavigate('/menu')}
                className="btn-gold"
              >
                <span>Order Now</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/menu')}
                className="btn-ghost-gold"
              >
                <span>Explore Menu</span>
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-sm text-[var(--muted-foreground)]"
            >
              <span className="inline-flex items-center gap-2 text-[var(--foreground)]/90">
                <span className="veg-mark" aria-hidden="true">
                  <span />
                </span>
                Pure Vegetarian
              </span>
              <span aria-hidden="true" className="text-[var(--primary)]/50">
                ·
              </span>
              <span className="text-[var(--foreground)]/90">Family Dining</span>
              <span aria-hidden="true" className="text-[var(--primary)]/50">
                ·
              </span>
              <span className="text-[var(--foreground)]/90">
                Table QR &amp; Takeaway
              </span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR DISHES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
              Guest favourites
            </p>
            <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Popular Dishes
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/menu')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline self-start sm:self-auto"
          >
            <span>View all {items.length} dishes</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {popularItems.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: 0.4,
                delay: Math.min(idx * 0.05, 0.25),
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] transition-transform duration-200 hover:-translate-y-0.5"
            >
              <DishMedia
                dishId={item.id}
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
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[var(--foreground)]">
                    {item.name}
                  </h3>
                  {item.description && (
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-end justify-between gap-3 border-t border-[var(--border)] pt-4">
                  <span className="font-display text-2xl font-semibold text-[var(--primary)] tabular-nums">
                    {item.prices.map((p) => `₹${p}`).join(' / ')}
                  </span>
                  <DishAddControl item={item} />
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* 3. BROWSE BY CATEGORY */}
      <section className="border-y border-[var(--border)] bg-[var(--card)]/50">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
                Something for everyone
              </p>
              <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                Browse by Category
              </h2>
            </div>
            <p className="text-sm text-[var(--muted-foreground)] tabular-nums">
              <strong className="font-display text-2xl text-[var(--primary)]">
                {items.length}+
              </strong>{' '}
              dishes on the menu
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((cat, idx) => {
              const count = categoryCounts.get(cat.id) || 0;
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min((idx % 8) * 0.03, 0.2),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onClick={() =>
                    onNavigate(`/menu?category=${encodeURIComponent(cat.id)}`)
                  }
                  className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-left transition-colors hover:border-[var(--primary)]/60"
                >
                  <span className="truncate font-medium text-[var(--foreground)] group-hover:text-[var(--primary)]">
                    {cat.name}
                  </span>
                  <span className="text-xs text-[var(--muted-foreground)] whitespace-nowrap shrink-0 tabular-nums">
                    {count} dishes →
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. ABOUT & WHY DINE WITH US (Warm Cream Heritage Band) */}
      <section
        id="about"
        className="bg-[var(--cream)] text-[var(--cream-foreground)]"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--secondary)]">
                About us
              </p>
              <h2 className="font-display text-4xl font-semibold leading-tight text-balance sm:text-5xl">
                A family table in the heart of Nawagaon
              </h2>
              <p className="text-base leading-relaxed text-[var(--cream-muted)]">
                <strong className="font-semibold text-[var(--cream-foreground)]">
                  Swad Sangwari – Family Restaurant &amp; Sweets
                </strong>{' '}
                is a vegetarian family restaurant in Sector 28 Mini Market, Nava
                Raipur. Our menu travels from rich North Indian curries and
                tandoor kababs to crisp South Indian dosas, Indo-Chinese
                favourites, pizzas, momos, shakes and everyday thalis.
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-2 text-xs font-semibold text-[var(--secondary)]">
                <span>Indian Vegetarian</span>
                <span aria-hidden="true">·</span>
                <span>North Indian</span>
                <span aria-hidden="true">·</span>
                <span>South Indian</span>
                <span aria-hidden="true">·</span>
                <span>Chinese</span>
                <span aria-hidden="true">·</span>
                <span>Snacks</span>
                <span aria-hidden="true">·</span>
                <span>Pizza &amp; Pasta</span>
                <span aria-hidden="true">·</span>
                <span>Beverages</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--secondary)]">
                Why dine with us
              </p>
              <h3 className="mt-2 font-display text-3xl font-semibold">
                Simple, honest, flavourful
              </h3>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-black/10 bg-white/70 p-5">
                  <h4 className="font-display text-xl font-semibold">
                    Pure vegetarian
                  </h4>
                  <p className="mt-1.5 text-sm text-[var(--cream-muted)]">
                    An all-vegetarian kitchen, with Jain and vegan options
                    prepared fresh on request.
                  </p>
                </div>
                <div className="rounded-xl border border-black/10 bg-white/70 p-5">
                  <h4 className="font-display text-xl font-semibold">
                    One menu, many cuisines
                  </h4>
                  <p className="mt-1.5 text-sm text-[var(--cream-muted)]">
                    North Indian, South Indian, Chinese, pizza, pasta, thalis and
                    fresh shakes.
                  </p>
                </div>
                <div className="rounded-xl border border-black/10 bg-white/70 p-5">
                  <h4 className="font-display text-xl font-semibold">
                    Made for families
                  </h4>
                  <p className="mt-1.5 text-sm text-[var(--cream-muted)]">
                    A relaxed dining room for everyday family meals, students and
                    celebrations.
                  </p>
                </div>
                <div className="rounded-xl border border-black/10 bg-white/70 p-5">
                  <h4 className="font-display text-xl font-semibold">
                    Table QR &amp; takeaway
                  </h4>
                  <p className="mt-1.5 text-sm text-[var(--cream-muted)]">
                    Scan the QR code at your table to order straight to the
                    kitchen, or book takeaway ahead.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. HOW ORDERING WORKS & LIVE QR TABLE ORDERING */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
                How ordering works
              </p>
              <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                Three easy steps
              </h2>
            </div>

            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="flex gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"
              >
                <span className="font-display text-3xl font-bold text-[var(--primary)] tabular-nums">
                  01
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold">
                    Scan table QR or browse the menu
                  </h3>
                  <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                    Point your phone camera at your table&apos;s QR code to open
                    Swad Sangwari&apos;s menu directly with your table number
                    pre-selected.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="flex gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"
              >
                <span className="font-display text-3xl font-bold text-[var(--primary)] tabular-nums">
                  02
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold">
                    Pick your dishes &amp; cooking notes
                  </h3>
                  <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                    Choose Full or Half portions, adjust spice notes, and place a
                    Dine-In, Self Pickup, or Nava Raipur Delivery order.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="flex gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"
              >
                <span className="font-display text-3xl font-bold text-[var(--primary)] tabular-nums">
                  03
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold">
                    Live kitchen updates &amp; table service
                  </h3>
                  <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                    Your order reaches the staff console instantly. Watch live
                    kitchen progress on your phone and request your bill anytime.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Interactive Table QR Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-[var(--primary)]/30 bg-[var(--card)] p-6 sm:p-8 text-center space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
                <QrCode className="h-4 w-4" />
                <span>Try Table QR Ordering</span>
              </div>

              <div className="mx-auto w-fit rounded-2xl border border-[var(--border)] bg-[#fdf9f2] p-3">
                <QrCodeGraphic value={sampleQrUrl} size={172} />
              </div>

              <div className="space-y-1">
                <h3 className="font-display text-2xl font-semibold">
                  Scan on phone or open Table 1
                </h3>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Select a table below to preview instant QR phone ordering right
                  at your seat.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {tables.slice(0, 4).map((tbl) => (
                  <button
                    key={tbl.id}
                    type="button"
                    onClick={() => onNavigate(`/menu?table=${tbl.id}`)}
                    className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)] whitespace-nowrap"
                  >
                    Open {tbl.label}
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-[var(--border)] flex flex-wrap justify-center gap-4 text-xs">
                <button
                  type="button"
                  onClick={() => onNavigate('/menu?table=T1')}
                  className="font-semibold text-[var(--primary)] hover:underline"
                >
                  Open Table 1 Menu →
                </button>
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                >
                  Open Cart Drawer
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 6. VISIT US / LOCATION & HOURS */}
      <section
        id="visit"
        className="border-t border-[var(--border)] bg-[var(--card)]/50"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
                Visit us
              </p>
              <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                Location &amp; Hours
              </h2>

              <div className="space-y-4 text-sm text-[var(--muted-foreground)]">
                <p className="flex items-start gap-3 text-base text-[var(--foreground)]">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-[var(--primary)]" />
                  <span>
                    Sector 28, Mini Market, Balak Chowk, Nawagaon, Atal
                    Nagar–Nava Raipur, Chhattisgarh 492018
                  </span>
                </p>
                <p className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" />
                  <span>
                    <strong className="text-[var(--foreground)]">
                      Open daily till 10:00 PM
                    </strong>{' '}
                    · Listed closing time 10 PM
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
                    Reservations are not accepted — walk in anytime · Approx.
                    ₹1–₹400 per person
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="https://maps.google.com/?q=Sector+28+Mini+Market+Balak+Chowk+Nawagaon+Nava+Raipur+Chhattisgarh+492018"
                  className="btn-gold-sm"
                >
                  <Navigation className="h-4 w-4" />
                  <span>Get Directions</span>
                </a>
                <a
                  href="https://wa.me/918103777209"
                  className="btn-ghost-gold py-2 px-4 text-sm"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5 text-[var(--primary)]" />
                  <h3 className="font-display text-2xl font-semibold">
                    Quick Access
                  </h3>
                </div>
                <p className="text-sm text-[var(--muted-foreground)]">
                  Jump directly to the full menu, preview table QR ordering on
                  your phone, or place a self-pickup or delivery order.
                </p>
                <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('/menu')}
                    className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-left text-sm font-semibold hover:border-[var(--primary)]"
                  >
                    Full Menu ({items.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/menu?table=T1')}
                    className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-left text-sm font-semibold hover:border-[var(--primary)]"
                  >
                    Table 1 QR Menu
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/menu?table=T2')}
                    className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-left text-sm font-semibold hover:border-[var(--primary)]"
                  >
                    Table 2 QR Menu
                  </button>
                  <button
                    type="button"
                    onClick={() => setCartOpen(true)}
                    className="rounded-xl border border-[var(--primary)]/40 bg-[var(--secondary)]/30 px-4 py-3 text-left text-sm font-semibold text-[var(--primary)] hover:border-[var(--primary)]"
                  >
                    Open Your Cart →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="border-t border-[var(--border)] bg-[var(--background)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full border border-[var(--primary)]/60 bg-[var(--secondary)] font-display text-base font-bold text-[var(--primary)]">
                  SS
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
              <p className="text-sm text-[var(--muted-foreground)]">
                Pure vegetarian family dining in Nava Raipur — Indian classics,
                South Indian, Chinese, pizza, snacks and sweets.
              </p>
            </div>

            <div className="space-y-2 text-sm text-[var(--muted-foreground)]">
              <p className="font-semibold text-[var(--foreground)]">Contact</p>
              <p>
                <a href="tel:+918103777209" className="hover:text-[var(--primary)]">
                  +91 81037 77209
                </a>
              </p>
              <p>
                <a
                  href="https://wa.me/918103777209"
                  className="hover:text-[var(--primary)]"
                >
                  WhatsApp us
                </a>
              </p>
              <p>
                Sector 28, Mini Market, Balak Chowk, Nawagaon, Atal Nagar–Nava
                Raipur, Chhattisgarh 492018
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
                  Full Menu
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/menu?table=T1')}
                  className="hover:text-[var(--primary)]"
                >
                  Table QR Ordering
                </button>
                <a
                  href="/staff"
                  className="hover:text-[var(--primary)]"
                >
                  Staff Portal
                </a>
                <p className="pt-1 text-xs">Closes 10:00 PM</p>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted-foreground)]">
            <p>© 2026 Swad Sangwari – Family Restaurant &amp; Sweets.</p>
            <a
              href="/staff"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--primary)]/40 bg-[var(--card)] px-4 py-2 font-semibold text-[var(--primary)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Staff Portal (PIN Login)</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
