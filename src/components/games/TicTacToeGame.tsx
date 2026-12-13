import { RotateCcw, Users, Cpu } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { playGameSound } from '../../lib/gameAudio.ts';

type Cell = 'X' | 'O' | null;
type GameMode = 'smart_bot' | 'casual_bot' | 'two_player';

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function evaluateWinner(board: Cell[]): { winner: 'X' | 'O' | 'DRAW' | null; line: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'DRAW', line: null };
  }
  return { winner: null, line: null };
}

function minimax(board: Cell[], isMaximizing: boolean, depth: number): number {
  const { winner } = evaluateWinner(board);
  if (winner === 'O') return 10 - depth;
  if (winner === 'X') return depth - 10;
  if (winner === 'DRAW') return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = 'O';
        best = Math.max(best, minimax(board, false, depth + 1));
        board[i] = null;
      }
    }
    return best;
  }

  let best = Infinity;
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = 'X';
      best = Math.min(best, minimax(board, true, depth + 1));
      board[i] = null;
    }
  }
  return best;
}

function pickBotMove(board: Cell[], smart: boolean): number {
  const open = board
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i !== -1);
  if (open.length === 0) return -1;

  if (!smart && Math.random() < 0.45) {
    return open[Math.floor(Math.random() * open.length)];
  }

  let bestScore = -Infinity;
  let bestMoves: number[] = [];
  for (const idx of open) {
    board[idx] = 'O';
    const score = minimax(board, false, 0);
    board[idx] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

interface TicTacToeGameProps {
  muted: boolean;
  wins: number;
  draws: number;
  losses: number;
  onRecordResult: (outcome: 'win' | 'draw' | 'loss') => void;
}

export function TicTacToeGame({
  muted,
  wins,
  draws,
  losses,
  onRecordResult,
}: TicTacToeGameProps) {
  const [mode, setMode] = useState<GameMode>('smart_bot');
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [botThinking, setBotThinking] = useState(false);

  const { winner, line } = evaluateWinner(board);

  const resetBoard = useCallback(
    (nextMode: GameMode = mode) => {
      playGameSound('click', muted);
      setMode(nextMode);
      setBoard(Array(9).fill(null));
      setTurn('X');
      setBotThinking(false);
    },
    [mode, muted]
  );

  // Trigger bot turn automatically with realistic 420ms delay
  useEffect(() => {
    if (mode === 'two_player' || turn !== 'O' || winner !== null) return;
    setBotThinking(true);
    const timer = window.setTimeout(() => {
      const next = [...board];
      const move = pickBotMove(next, mode === 'smart_bot');
      if (move !== -1) {
        next[move] = 'O';
        setBoard(next);
        const res = evaluateWinner(next);
        if (res.winner === 'O') {
          playGameSound('hurt', muted);
          onRecordResult('loss');
        } else if (res.winner === 'DRAW') {
          playGameSound('click', muted);
          onRecordResult('draw');
        } else {
          playGameSound('flip', muted);
        }
        setTurn('X');
      }
      setBotThinking(false);
    }, 420);

    return () => window.clearTimeout(timer);
  }, [board, mode, turn, winner, muted, onRecordResult]);

  const handleCellClick = (idx: number) => {
    if (board[idx] !== null || winner !== null || botThinking) return;
    if (mode !== 'two_player' && turn === 'O') return;

    const next = [...board];
    next[idx] = turn;
    setBoard(next);

    const res = evaluateWinner(next);
    if (res.winner === 'X') {
      playGameSound('win', muted);
      if (mode !== 'two_player') onRecordResult('win');
    } else if (res.winner === 'O') {
      playGameSound('win', muted);
    } else if (res.winner === 'DRAW') {
      playGameSound('click', muted);
      if (mode !== 'two_player') onRecordResult('draw');
    } else {
      playGameSound('flip', muted);
    }

    setTurn(turn === 'X' ? 'O' : 'X');
  };

  const statusText =
    winner === 'DRAW'
      ? "Draw — Well Played!"
      : winner === 'X'
        ? mode === 'two_player'
          ? 'Player X Wins!'
          : 'You Beat Chef Bot!'
        : winner === 'O'
          ? mode === 'two_player'
            ? 'Player O Wins!'
            : 'Chef Bot Wins!'
          : botThinking
            ? 'Chef Bot is thinking…'
            : mode === 'two_player'
              ? `Player ${turn}'s Turn`
              : 'Your Turn (X)';

  return (
    <div className="space-y-5">
      {/* Mode Switcher & Tally HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3 text-xs">
        <div className="flex flex-wrap items-center gap-3 tabular-nums">
          <span>
            Wins: <strong className="text-emerald-400">{wins}</strong>
          </span>
          <span aria-hidden="true" className="text-[var(--muted-foreground)]">
            ·
          </span>
          <span>
            Draws: <strong className="text-[var(--foreground)]">{draws}</strong>
          </span>
          <span aria-hidden="true" className="text-[var(--muted-foreground)]">
            ·
          </span>
          <span>
            Bot Wins: <strong className="text-[var(--primary)]">{losses}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'smart_bot' as const, label: 'Chef Bot (Smart)', icon: Cpu },
            { id: 'casual_bot' as const, label: 'Chef Bot (Easy)', icon: Cpu },
            { id: 'two_player' as const, label: '2P Pass & Play', icon: Users },
          ].map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => resetBoard(m.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Turn Status + Play Board */}
      <div className="flex flex-col items-center space-y-4 py-2">
        <p className="font-display text-2xl font-semibold text-[var(--primary)]">
          {statusText}
        </p>

        <div
          className="grid w-full max-w-[300px] grid-cols-3 gap-2.5"
          role="grid"
          aria-label="Tic-Tac-Toe board"
        >
          {board.map((cell, idx) => {
            const isWinCell = line?.includes(idx) ?? false;
            return (
              <motion.button
                key={idx}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => handleCellClick(idx)}
                disabled={cell !== null || winner !== null || botThinking}
                aria-label={`Row ${Math.floor(idx / 3) + 1} Column ${(idx % 3) + 1}${cell ? `, ${cell}` : ''}`}
                className={`flex aspect-square min-h-[76px] items-center justify-center rounded-xl border font-display text-4xl font-bold transition-colors ${
                  isWinCell
                    ? 'border-[var(--primary)] bg-[var(--primary)]/20 text-[var(--primary)]'
                    : 'border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]/50'
                }`}
              >
                {cell && (
                  <motion.span
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                    className={
                      cell === 'X'
                        ? 'text-[var(--primary)]'
                        : 'text-[var(--foreground)]'
                    }
                  >
                    {cell}
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => resetBoard(mode)}
          className="btn-gold-sm px-5 py-2.5"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{winner ? 'Play Again' : 'Reset Board'}</span>
        </button>
      </div>
    </div>
  );
}
