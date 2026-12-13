import {
  Gamepad2,
  Grid3x3,
  Layers,
  Trophy,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext.tsx';
import {
  type GameRecords,
  loadGameRecords,
  saveGameRecords,
} from '../../lib/gameAudio.ts';
import type { GameId, GameScoreEntry } from '../../types.ts';
import { MemoryMatchGame } from './MemoryMatchGame.tsx';
import { ThaliCatchGame } from './ThaliCatchGame.tsx';
import { TicTacToeGame } from './TicTacToeGame.tsx';

export type ActiveGameId = 'catcher' | 'memory' | 'tictactoe';

const GAME_TABS: {
  id: ActiveGameId;
  label: string;
  subtitle: string;
  icon: typeof Gamepad2;
}[] = [
  {
    id: 'catcher',
    label: 'Thali Catcher',
    subtitle: 'Catch hot snacks & sweets',
    icon: Gamepad2,
  },
  {
    id: 'memory',
    label: 'Spice Match',
    subtitle: 'Memory pair puzzle',
    icon: Layers,
  },
  {
    id: 'tictactoe',
    label: 'Table X-O',
    subtitle: '2-Player or vs Chef Bot',
    icon: Grid3x3,
  },
];

interface TableGamesLoungeProps {
  compact?: boolean;
}

export function TableGamesLounge({ compact = false }: TableGamesLoungeProps) {
  const { leaderboard, activeTable, submitGameScore } = useRestaurant();
  const [activeGame, setActiveGame] = useState<ActiveGameId>('catcher');
  const [memoryFilter, setMemoryFilter] = useState<'memory_easy' | 'memory_classic'>(
    'memory_easy'
  );
  const [records, setRecords] = useState<GameRecords>(() => loadGameRecords());
  const [lastRankNote, setLastRankNote] = useState<string | null>(null);

  const toggleMute = () => {
    setRecords((prev) => saveGameRecords({ muted: !prev.muted }));
  };

  const updatePlayerName = (name: string) => {
    setRecords((prev) => saveGameRecords({ playerName: name }));
  };

  const resolvePlayerLabel = useCallback(() => {
    const clean = records.playerName.trim();
    if (clean.length >= 2) return clean;
    if (activeTable) return `${activeTable.label} Guest`;
    return 'Guest Diner';
  }, [records.playerName, activeTable]);

  const pushScoreToServer = useCallback(
    async (gameId: GameId, score: number) => {
      const res = await submitGameScore({
        gameId,
        playerName: resolvePlayerLabel(),
        tableLabel: activeTable?.label,
        score,
      });
      if (res.synced && res.rank) {
        setLastRankNote(`Saved to Table Leaderboard · Rank #${res.rank}`);
        window.setTimeout(() => setLastRankNote(null), 5000);
      }
    },
    [submitGameScore, resolvePlayerLabel, activeTable]
  );

  const handleThaliGameOver = useCallback(
    (score: number) => {
      if (score > records.thaliBestScore) {
        setRecords((prev) => saveGameRecords({ thaliBestScore: score }));
      }
      if (score >= 10) {
        void pushScoreToServer('catcher', score);
      }
    },
    [records.thaliBestScore, pushScoreToServer]
  );

  const handleMemoryFinish = useCallback(
    (difficulty: 'easy' | 'classic', moves: number) => {
      const boardKey: GameId =
        difficulty === 'easy' ? 'memory_easy' : 'memory_classic';
      setMemoryFilter(boardKey);
      setRecords((prev) => {
        if (difficulty === 'easy') {
          if (
            prev.memoryBestMovesEasy === null ||
            moves < prev.memoryBestMovesEasy
          ) {
            return saveGameRecords({ memoryBestMovesEasy: moves });
          }
          return prev;
        }
        if (
          prev.memoryBestMovesClassic === null ||
          moves < prev.memoryBestMovesClassic
        ) {
          return saveGameRecords({ memoryBestMovesClassic: moves });
        }
        return prev;
      });
      void pushScoreToServer(boardKey, moves);
    },
    [pushScoreToServer]
  );

  const handleTicTacToeResult = useCallback(
    (outcome: 'win' | 'draw' | 'loss') => {
      let updatedWins = records.tttWins;
      setRecords((prev) => {
        updatedWins = prev.tttWins + (outcome === 'win' ? 1 : 0);
        return saveGameRecords({
          tttWins: updatedWins,
          tttDraws: prev.tttDraws + (outcome === 'draw' ? 1 : 0),
          tttLosses: prev.tttLosses + (outcome === 'loss' ? 1 : 0),
        });
      });
      if (outcome === 'win') {
        void pushScoreToServer('tictactoe', updatedWins);
      }
    },
    [records.tttWins, pushScoreToServer]
  );

  const activeLeaderboardKey: GameId =
    activeGame === 'catcher'
      ? 'catcher'
      : activeGame === 'tictactoe'
        ? 'tictactoe'
        : memoryFilter;

  const activeLeaderboardRows: GameScoreEntry[] =
    leaderboard[activeLeaderboardKey] || [];

  return (
    <div
      className={`rounded-2xl border border-[var(--border)] bg-[var(--card)] ${
        compact ? 'p-4 sm:p-6' : 'p-5 sm:p-8'
      }`}
    >
      {/* Top Game Selector Bar + Player Name + Sound Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Choose a table game"
        >
          {GAME_TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = activeGame === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveGame(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  selected
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-gold)]'
                    : 'border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50 hover:text-[var(--foreground)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center">
            <User className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--muted-foreground)]" />
            <input
              type="text"
              maxLength={24}
              value={records.playerName}
              onChange={(e) => updatePlayerName(e.target.value)}
              placeholder={activeTable ? `${activeTable.label} Name` : 'Your Name'}
              aria-label="Player name for table leaderboard"
              className="w-36 rounded-xl border border-[var(--border)] bg-[var(--background)] py-1.5 pl-8 pr-2.5 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none sm:w-44"
            />
          </div>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={records.muted ? 'Unmute game sounds' : 'Mute game sounds'}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--foreground)] whitespace-nowrap shrink-0"
          >
            {records.muted ? (
              <>
                <VolumeX className="h-4 w-4" />
                <span>Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 text-[var(--primary)]" />
                <span>Sound On</span>
              </>
            )}
          </button>
        </div>
      </div>

      {lastRankNote && (
        <div className="mb-4 rounded-xl border border-[var(--primary)]/35 bg-[var(--primary)]/10 px-4 py-2 text-xs font-semibold text-[var(--primary)]">
          {lastRankNote}
        </div>
      )}

      {/* Main Split: Active Game Arena + Live Restaurant Leaderboard */}
      <div
        className={`grid grid-cols-1 gap-6 ${
          compact ? '' : 'lg:grid-cols-12 lg:items-start'
        }`}
      >
        <div className={compact ? '' : 'lg:col-span-8'}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeGame}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeGame === 'catcher' && (
                <ThaliCatchGame
                  muted={records.muted}
                  bestScore={records.thaliBestScore}
                  onGameOver={handleThaliGameOver}
                />
              )}

              {activeGame === 'memory' && (
                <MemoryMatchGame
                  muted={records.muted}
                  bestMovesEasy={records.memoryBestMovesEasy}
                  bestMovesClassic={records.memoryBestMovesClassic}
                  onFinish={handleMemoryFinish}
                />
              )}

              {activeGame === 'tictactoe' && (
                <TicTacToeGame
                  muted={records.muted}
                  wins={records.tttWins}
                  draws={records.tttDraws}
                  losses={records.tttLosses}
                  onRecordResult={handleTicTacToeResult}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Live Restaurant Leaderboard */}
        <aside
          className={`rounded-xl border border-[var(--border)] bg-[var(--background)]/85 p-4 ${
            compact ? '' : 'lg:col-span-4'
          }`}
          aria-label="Live restaurant high scores"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-[var(--primary)]" />
              <h3 className="font-display text-xl font-semibold">
                Table Leaderboard
              </h3>
            </div>
            {activeGame === 'memory' && (
              <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setMemoryFilter('memory_easy')}
                  className={`rounded px-2 py-0.5 font-medium ${
                    memoryFilter === 'memory_easy'
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                      : 'text-[var(--muted-foreground)]'
                  }`}
                >
                  4×3
                </button>
                <button
                  type="button"
                  onClick={() => setMemoryFilter('memory_classic')}
                  className={`rounded px-2 py-0.5 font-medium ${
                    memoryFilter === 'memory_classic'
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                      : 'text-[var(--muted-foreground)]'
                  }`}
                >
                  4×4
                </button>
              </div>
            )}
          </div>

          {activeLeaderboardRows.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--muted-foreground)]">
              Be the first guest to set a restaurant record today!
            </p>
          ) : (
            <ol className="mt-3 divide-y divide-[var(--border)]">
              {activeLeaderboardRows.slice(0, 7).map((row, idx) => (
                <li
                  key={row.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`w-5 shrink-0 font-display text-base font-bold tabular-nums ${
                        idx === 0
                          ? 'text-[var(--primary)]'
                          : 'text-[var(--muted-foreground)]'
                      }`}
                    >
                      {idx + 1}.
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[var(--foreground)]">
                        {row.playerName}
                      </p>
                      <p className="truncate text-[11px] text-[var(--muted-foreground)]">
                        {row.tableLabel ? row.tableLabel : 'Walk-In Diner'}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-semibold text-[var(--primary)] tabular-nums">
                    {row.metricLabel}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>
    </div>
  );
}

interface TableGamesModalProps {
  open: boolean;
  onClose: () => void;
}

export function TableGamesModal({ open, onClose }: TableGamesModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Table Games Lounge"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[var(--primary)]/35 bg-[var(--background)] p-4 shadow-2xl sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
                  While Your Food Is Prepared
                </p>
                <h2 className="font-display text-2xl font-semibold sm:text-3xl">
                  Swad Sangwari Table Games
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close games lounge"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <TableGamesLounge compact />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
