import { RotateCcw, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { playGameSound } from '../../lib/gameAudio.ts';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';
type Difficulty = 'easy' | 'classic';

interface DishCardDef {
  key: string;
  label: string;
  accent: string;
  svg: React.ReactNode;
}

const DISH_POOL: DishCardDef[] = [
  {
    key: 'thali',
    label: 'Royal Thali',
    accent: '#e4b343',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none">
        <circle cx="24" cy="24" r="19" stroke="#e4b343" strokeWidth="2.2" />
        <circle cx="24" cy="25" r="5" fill="#d97706" />
        <circle cx="15" cy="17" r="3.5" fill="#22c55e" />
        <circle cx="24" cy="14" r="3.5" fill="#f59e0b" />
        <circle cx="33" cy="17" r="3.5" fill="#ef4444" />
        <path d="M15 33H33" stroke="#e4b343" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: 'dosa',
    label: 'Masala Dosa',
    accent: '#f59e0b',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none">
        <path
          d="M8 31L39 14L41 25L12 36C9.5 36 7 33.5 8 31Z"
          fill="#f59e0b"
          fillOpacity="0.88"
          stroke="#fde68a"
          strokeWidth="1.6"
        />
        <circle cx="15" cy="19" r="3.2" fill="#22c55e" />
        <circle cx="23" cy="16" r="3.2" fill="#f97316" />
      </svg>
    ),
  },
  {
    key: 'pizza',
    label: 'Veg Pizza',
    accent: '#fb923c',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none">
        <path
          d="M24 8L40 37C31 41 17 41 8 37L24 8Z"
          fill="#fbbf24"
          stroke="#d97706"
          strokeWidth="2"
        />
        <path
          d="M8 35C17 39 31 39 40 35"
          stroke="#92400e"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="24" cy="21" r="2.6" fill="#dc2626" />
        <circle cx="19" cy="29" r="2.4" fill="#16a34a" />
        <circle cx="29" cy="29" r="2.4" fill="#dc2626" />
      </svg>
    ),
  },
  {
    key: 'samosa',
    label: 'Samosa',
    accent: '#eab308',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none">
        <path
          d="M24 10L39 34C39 36 37 37 35 37H13C11 37 9 36 9 34L24 10Z"
          fill="#eab308"
          stroke="#fef08a"
          strokeWidth="1.6"
        />
        <path
          d="M17 30C20 26 26 26 30 30"
          stroke="#78350f"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    key: 'gulab',
    label: 'Gulab Jamun',
    accent: '#d97706',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none">
        <ellipse
          cx="24"
          cy="34"
          rx="16"
          ry="6"
          fill="#3f2718"
          stroke="#e4b343"
          strokeWidth="1.6"
        />
        <circle cx="18" cy="26" r="6" fill="#9a3412" stroke="#fdba74" strokeWidth="1.2" />
        <circle cx="30" cy="26" r="6" fill="#9a3412" stroke="#fdba74" strokeWidth="1.2" />
        <circle cx="24" cy="19" r="6" fill="#b45309" stroke="#fde68a" strokeWidth="1.2" />
      </svg>
    ),
  },
  {
    key: 'lassi',
    label: 'Kesar Lassi',
    accent: '#fde047',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none">
        <path
          d="M15 15H33L30 39H18L15 15Z"
          fill="#fef3c7"
          stroke="#e4b343"
          strokeWidth="2"
        />
        <path d="M16 20H32" stroke="#f59e0b" strokeWidth="2.5" />
        <path d="M27 15L32 7" stroke="#22c55e" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: 'burger',
    label: 'Veg Burger',
    accent: '#f97316',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none">
        <path
          d="M10 22C10 14 38 14 38 22H10Z"
          fill="#f59e0b"
          stroke="#fde68a"
          strokeWidth="1.4"
        />
        <rect x="9" y="24" width="30" height="4" rx="2" fill="#22c55e" />
        <rect x="9" y="28" width="30" height="4.5" rx="2" fill="#9a3412" />
        <rect x="10" y="33" width="28" height="5" rx="2.5" fill="#d97706" />
      </svg>
    ),
  },
  {
    key: 'biryani',
    label: 'Veg Biryani',
    accent: '#facc15',
    svg: (
      <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none">
        <path
          d="M10 25H38C38 34 31 39 24 39C17 39 10 34 10 25Z"
          fill="#991b1b"
          stroke="#e4b343"
          strokeWidth="1.8"
        />
        <path
          d="M12 25C14 19 34 19 36 25"
          fill="#facc15"
          stroke="#fef08a"
          strokeWidth="1.4"
        />
        <path d="M18 14C18 11 20 11 20 9" stroke="#e4b343" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M24 13C24 10 26 10 26 8" stroke="#e4b343" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M30 14C30 11 32 11 32 9" stroke="#e4b343" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
];

interface CardInstance {
  uid: number;
  dish: DishCardDef;
  flipped: boolean;
  matched: boolean;
}

interface MemoryMatchGameProps {
  muted: boolean;
  bestMovesEasy: number | null;
  bestMovesClassic: number | null;
  onFinish: (difficulty: Difficulty, moves: number) => void;
}

export function MemoryMatchGame({
  muted,
  bestMovesEasy,
  bestMovesClassic,
  onFinish,
}: MemoryMatchGameProps) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [cards, setCards] = useState<CardInstance[]>([]);
  const [flippedUids, setFlippedUids] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [locked, setLocked] = useState(false);

  const pairCount = difficulty === 'easy' ? 6 : 8;
  const bestMoves = difficulty === 'easy' ? bestMovesEasy : bestMovesClassic;

  const startRound = useCallback(
    (selectedDifficulty: Difficulty = difficulty) => {
      playGameSound('click', muted);
      const count = selectedDifficulty === 'easy' ? 6 : 8;
      const chosen = DISH_POOL.slice(0, count);
      const deck: CardInstance[] = [...chosen, ...chosen]
        .map((dish, i) => ({
          uid: i + Math.random(),
          dish,
          flipped: false,
          matched: false,
        }))
        .sort(() => Math.random() - 0.5);

      setDifficulty(selectedDifficulty);
      setCards(deck);
      setFlippedUids([]);
      setMoves(0);
      setElapsedSec(0);
      setLocked(false);
      setGameState('PLAYING');
    },
    [difficulty, muted]
  );

  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [gameState]);

  const matchedPairs = cards.filter((c) => c.matched).length / 2;

  const handleCardTap = (uid: number) => {
    if (gameState !== 'PLAYING' || locked) return;
    const target = cards.find((c) => c.uid === uid);
    if (!target || target.flipped || target.matched) return;

    playGameSound('flip', muted);

    const nextCards = cards.map((c) =>
      c.uid === uid ? { ...c, flipped: true } : c
    );
    const nextFlipped = [...flippedUids, uid];
    setCards(nextCards);
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      setLocked(true);

      const first = nextCards.find((c) => c.uid === nextFlipped[0]);
      const second = nextCards.find((c) => c.uid === nextFlipped[1]);

      if (first && second && first.dish.key === second.dish.key) {
        window.setTimeout(() => {
          playGameSound('match', muted);
          const updated = nextCards.map((c) =>
            c.uid === first.uid || c.uid === second.uid
              ? { ...c, matched: true }
              : c
          );
          setCards(updated);
          setFlippedUids([]);
          setLocked(false);

          if (updated.every((c) => c.matched)) {
            playGameSound('win', muted);
            setGameState('GAME_OVER');
            onFinish(difficulty, nextMoves);
          }
        }, 220);
      } else {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.uid === nextFlipped[0] || c.uid === nextFlipped[1]
                ? { ...c, flipped: false }
                : c
            )
          );
          setFlippedUids([]);
          setLocked(false);
        }, 620);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Unobtrusive Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3 text-xs">
        <div className="flex flex-wrap items-center gap-4 tabular-nums">
          <span>
            Moves:{' '}
            <strong className="text-sm text-[var(--foreground)]">{moves}</strong>
          </span>
          <span aria-hidden="true" className="text-[var(--muted-foreground)]">
            ·
          </span>
          <span>
            Pairs:{' '}
            <strong className="text-sm text-[var(--primary)]">
              {matchedPairs}/{pairCount}
            </strong>
          </span>
          <span aria-hidden="true" className="text-[var(--muted-foreground)]">
            ·
          </span>
          <span>
            Time:{' '}
            <strong className="text-sm text-[var(--foreground)]">
              {elapsedSec}s
            </strong>
          </span>
          {bestMoves !== null && (
            <>
              <span aria-hidden="true" className="text-[var(--muted-foreground)]">
                ·
              </span>
              <span className="text-[var(--primary)]">
                Best: <strong>{bestMoves} moves</strong>
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-[var(--border)] bg-[var(--background)] p-0.5">
            <button
              type="button"
              onClick={() => startRound('easy')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                difficulty === 'easy'
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
              }`}
            >
              4×3 Easy
            </button>
            <button
              type="button"
              onClick={() => startRound('classic')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                difficulty === 'classic'
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
              }`}
            >
              4×4 Classic
            </button>
          </div>

          {gameState !== 'TITLE_MENU' && (
            <button
              type="button"
              onClick={() => startRound(difficulty)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 text-xs font-medium text-[var(--foreground)] hover:border-[var(--primary)] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restart</span>
            </button>
          )}
        </div>
      </div>

      {/* Stage Area */}
      {gameState === 'TITLE_MENU' && (
        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--background)]/75 p-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
            Memory Puzzle
          </p>
          <h3 className="mt-2 font-display text-3xl font-semibold">
            Spice &amp; Thali Match
          </h3>
          <p className="mt-2 max-w-md text-sm text-[var(--muted-foreground)]">
            Flip two coasters at a time to pair matching Swad Sangwari dishes
            in the fewest moves while your food is prepared fresh.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => startRound('easy')}
              className="btn-gold-sm px-5 py-2.5"
            >
              Start 4×3 Game
            </button>
            <button
              type="button"
              onClick={() => startRound('classic')}
              className="btn-ghost-gold py-2 px-5 text-sm"
            >
              Start 4×4 Classic
            </button>
          </div>
        </div>
      )}

      {gameState === 'PLAYING' && (
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-2.5 sm:gap-3">
          {cards.map((card) => {
            const revealed = card.flipped || card.matched;
            return (
              <motion.button
                key={card.uid}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleCardTap(card.uid)}
                disabled={revealed}
                aria-label={revealed ? card.dish.label : 'Hidden dish card'}
                className={`group relative flex aspect-square min-h-[68px] flex-col items-center justify-center rounded-xl border transition-all duration-200 ${
                  card.matched
                    ? 'border-emerald-500/55 bg-emerald-950/25'
                    : revealed
                      ? 'border-[var(--primary)] bg-[var(--card)]'
                      : 'border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]/60'
                }`}
              >
                {revealed ? (
                  <motion.div
                    initial={{ scale: 0.78, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.16 }}
                    className="flex flex-col items-center gap-1 px-1"
                  >
                    {card.dish.svg}
                    <span className="max-w-full truncate text-[10px] font-semibold text-[var(--foreground)]">
                      {card.dish.label}
                    </span>
                  </motion.div>
                ) : (
                  <span className="font-display text-lg font-bold text-[var(--primary)]/55 transition-colors group-hover:text-[var(--primary)]">
                    SS
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      )}

      {gameState === 'GAME_OVER' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-[var(--primary)]/40 bg-[var(--background)]/85 p-6 text-center"
        >
          <Trophy className="h-10 w-10 text-[var(--primary)]" />
          <h3 className="mt-3 font-display text-3xl font-semibold">
            Table Cleared!
          </h3>
          <p className="mt-1 text-sm text-[var(--muted-foreground)] tabular-nums">
            Matched all {pairCount} dishes in{' '}
            <strong className="text-[var(--foreground)]">{moves} moves</strong>{' '}
            ({elapsedSec}s).
          </p>
          {bestMoves !== null && moves <= bestMoves && (
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
              Personal Best Record
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => startRound(difficulty)}
              className="btn-gold-sm px-5 py-2.5"
            >
              Play Again
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
