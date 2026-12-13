import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { playGameSound } from '../../lib/gameAudio.ts';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

interface FallingItem {
  x: number;
  y: number;
  vy: number;
  kind: 'samosa' | 'jamun' | 'rasmalai' | 'chili';
  radius: number;
}

interface FloatingLabel {
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
}

interface ThaliCatchGameProps {
  muted: boolean;
  bestScore: number;
  onGameOver: (score: number) => void;
}

export function ThaliCatchGame({
  muted,
  bestScore,
  onGameOver,
}: ThaliCatchGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(1);

  const stateRef = useRef<{
    mode: GameState;
    muted: boolean;
    width: number;
    height: number;
    paddleX: number;
    paddleWidth: number;
    keys: { left: boolean; right: boolean };
    items: FallingItem[];
    popups: FloatingLabel[];
    score: number;
    lives: number;
    combo: number;
    spawnTimer: number;
    elapsed: number;
  }>({
    mode: 'TITLE_MENU',
    muted,
    width: 600,
    height: 360,
    paddleX: 300,
    paddleWidth: 96,
    keys: { left: false, right: false },
    items: [],
    popups: [],
    score: 0,
    lives: 3,
    combo: 1,
    spawnTimer: 0,
    elapsed: 0,
  });

  useEffect(() => {
    stateRef.current.muted = muted;
  }, [muted]);

  const startNewGame = useCallback(() => {
    playGameSound('click', stateRef.current.muted);
    const s = stateRef.current;
    s.items = [];
    s.popups = [];
    s.score = 0;
    s.lives = 3;
    s.combo = 1;
    s.spawnTimer = 0.25;
    s.elapsed = 0;
    s.paddleX = s.width / 2;
    s.mode = 'PLAYING';
    setScore(0);
    setLives(3);
    setCombo(1);
    setGameState('PLAYING');
  }, []);

  const togglePause = useCallback(() => {
    const s = stateRef.current;
    if (s.mode === 'PLAYING') {
      s.mode = 'PAUSED';
      setGameState('PAUSED');
    } else if (s.mode === 'PAUSED') {
      s.mode = 'PLAYING';
      setGameState('PLAYING');
    }
  }, []);

  // Keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        stateRef.current.keys.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        stateRef.current.keys.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        stateRef.current.keys.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        stateRef.current.keys.right = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // 60FPS HiDPI Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, Math.floor(rect.width));
      const h = 360;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stateRef.current.width = w;
      stateRef.current.height = h;
      stateRef.current.paddleWidth = Math.min(110, Math.max(82, w * 0.18));
      stateRef.current.paddleX = Math.min(
        Math.max(stateRef.current.paddleX, stateRef.current.paddleWidth / 2),
        w - stateRef.current.paddleWidth / 2
      );
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    let rafId = 0;
    let lastTime = performance.now();

    const drawItem = (it: FallingItem) => {
      ctx.save();
      ctx.translate(it.x, it.y);
      if (it.kind === 'samosa') {
        ctx.fillStyle = '#eab308';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(14, 11);
        ctx.lineTo(-14, 11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (it.kind === 'jamun') {
        ctx.fillStyle = '#9a3412';
        ctx.strokeStyle = '#fdba74';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (it.kind === 'rasmalai') {
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#fffbeb';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Chili hazard
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 2, 7, 14, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-2, -10);
        ctx.lineTo(-7, -15);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawThaliPaddle = (x: number, y: number, w: number) => {
      ctx.save();
      ctx.translate(x, y);
      // Outer brass rim
      ctx.fillStyle = '#d4a348';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -9, w, 18, 9);
      ctx.fill();
      ctx.stroke();

      // Inner dark velvet groove
      ctx.fillStyle = '#3b1c14';
      ctx.beginPath();
      ctx.roundRect(-w / 2 + 8, -4.5, w - 16, 9, 5);
      ctx.fill();
      ctx.restore();
    };

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const s = stateRef.current;

      // Background subtle kitchen felt canvas
      ctx.fillStyle = '#181411';
      ctx.fillRect(0, 0, s.width, s.height);

      // Subtle warm grid hairlines
      ctx.strokeStyle = 'rgba(212, 163, 72, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < s.width; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, s.height);
        ctx.stroke();
      }

      if (s.mode === 'PLAYING') {
        s.elapsed += dt;
        const speedMult = 1 + Math.min(s.elapsed / 32, 1.35);

        const moveSpeed = 430;
        if (s.keys.left) s.paddleX -= moveSpeed * dt;
        if (s.keys.right) s.paddleX += moveSpeed * dt;
        s.paddleX = Math.min(
          Math.max(s.paddleX, s.paddleWidth / 2 + 8),
          s.width - s.paddleWidth / 2 - 8
        );

        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          const r = Math.random();
          const kind: FallingItem['kind'] =
            r < 0.24
              ? 'chili'
              : r < 0.62
                ? 'samosa'
                : r < 0.88
                  ? 'jamun'
                  : 'rasmalai';
          s.items.push({
            x: 24 + Math.random() * (s.width - 48),
            y: -18,
            vy: (kind === 'rasmalai' ? 195 : kind === 'chili' ? 175 : 155) * speedMult,
            kind,
            radius: 14,
          });
          s.spawnTimer = Math.max(0.36, 0.92 - s.elapsed * 0.012);
        }

        const paddleY = s.height - 28;
        const nextItems: FallingItem[] = [];

        for (const it of s.items) {
          it.y += it.vy * dt;

          const hitY = it.y + it.radius >= paddleY - 9 && it.y - it.radius <= paddleY + 9;
          const hitX = Math.abs(it.x - s.paddleX) <= s.paddleWidth / 2 + 10;

          if (hitY && hitX) {
            if (it.kind === 'chili') {
              s.lives -= 1;
              s.combo = 1;
              playGameSound('hurt', s.muted);
              s.popups.push({
                x: it.x,
                y: paddleY - 16,
                text: '-1 Life',
                color: '#f87171',
                alpha: 1,
              });
              setLives(s.lives);
              setCombo(1);

              if (s.lives <= 0) {
                s.mode = 'GAME_OVER';
                setGameState('GAME_OVER');
                onGameOver(s.score);
              }
            } else {
              const basePts =
                it.kind === 'rasmalai' ? 35 : it.kind === 'jamun' ? 20 : 10;
              const pts = basePts * s.combo;
              s.score += pts;
              s.combo = Math.min(4, s.combo + (it.kind === 'rasmalai' ? 1 : 0));
              if (s.score % 100 < pts && s.combo < 3) {
                s.combo = Math.min(3, s.combo + 1);
              }
              playGameSound('catch', s.muted);
              s.popups.push({
                x: it.x,
                y: paddleY - 16,
                text: `+${pts}`,
                color: '#fde047',
                alpha: 1,
              });
              setScore(s.score);
              setCombo(s.combo);
            }
            continue;
          }

          if (it.y < s.height + 24) {
            nextItems.push(it);
          }
        }
        s.items = nextItems;
      }

      for (const it of s.items) {
        drawItem(it);
      }

      drawThaliPaddle(s.paddleX, s.height - 28, s.paddleWidth);

      // Popups
      const nextPopups: FloatingLabel[] = [];
      for (const p of s.popups) {
        p.y -= 36 * dt;
        p.alpha -= 1.5 * dt;
        if (p.alpha > 0) {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.font = '700 13px Manrope, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(p.text, p.x, p.y);
          ctx.restore();
          nextPopups.push(p);
        }
      }
      s.popups = nextPopups;

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [onGameOver]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (stateRef.current.mode !== 'PLAYING') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    stateRef.current.paddleX = Math.min(
      Math.max(x, stateRef.current.paddleWidth / 2 + 8),
      stateRef.current.width - stateRef.current.paddleWidth / 2 - 8
    );
  };

  return (
    <div className="space-y-3">
      {/* Top Unobtrusive HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3 text-xs">
        <div className="flex flex-wrap items-center gap-4 tabular-nums">
          <span>
            Score:{' '}
            <strong className="text-sm text-[var(--primary)]">{score}</strong>
          </span>
          <span aria-hidden="true" className="text-[var(--muted-foreground)]">
            ·
          </span>
          <span>
            Best:{' '}
            <strong className="text-sm text-[var(--foreground)]">
              {Math.max(bestScore, score)}
            </strong>
          </span>
          <span aria-hidden="true" className="text-[var(--muted-foreground)]">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="sr-only">Lives remaining:</span>
            {Array.from({ length: 3 }).map((_, i) => (
              <Heart
                key={i}
                className={`h-3.5 w-3.5 ${
                  i < lives
                    ? 'fill-rose-500 text-rose-500'
                    : 'text-[var(--muted-foreground)]/35'
                }`}
              />
            ))}
            <span className="font-semibold text-[var(--foreground)]">
              {lives}/3
            </span>
          </span>
          {combo > 1 && (
            <>
              <span aria-hidden="true" className="text-[var(--muted-foreground)]">
                ·
              </span>
              <span className="font-semibold text-emerald-400">
                {combo}x Combo
              </span>
            </>
          )}
        </div>

        {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePause}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1 text-xs font-medium text-[var(--foreground)] hover:border-[var(--primary)] whitespace-nowrap"
            >
              {gameState === 'PAUSED' ? (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={startNewGame}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1 text-xs font-medium text-[var(--foreground)] hover:border-[var(--primary)] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restart</span>
            </button>
          </div>
        )}
      </div>

      {/* Canvas Arena */}
      <div className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[#181411]">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerMove}
          onPointerMove={handlePointerMove}
          className="block w-full touch-none cursor-ew-resize"
        />

        {gameState === 'TITLE_MENU' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[oklch(12%_0.01_40/0.86)] p-6 text-center backdrop-blur-[2px]">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
              Table Arcade
            </p>
            <h3 className="mt-2 font-display text-3xl font-semibold">
              Thali Catcher
            </h3>
            <p className="mt-2 max-w-md text-sm text-[var(--muted-foreground)]">
              Slide your brass thali to catch Samosas, Gulab Jamun, and Golden
              Rasmalai. Dodge red chilies! Slide on screen or use Arrow keys.
            </p>
            <button
              type="button"
              onClick={startNewGame}
              className="btn-gold-sm mt-5 px-6 py-2.5"
            >
              <Play className="h-4 w-4" />
              <span>Start Game</span>
            </button>
          </div>
        )}

        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[oklch(12%_0.01_40/0.78)] p-6 text-center backdrop-blur-[2px]">
            <h3 className="font-display text-3xl font-semibold">Game Paused</h3>
            <button
              type="button"
              onClick={togglePause}
              className="btn-gold-sm mt-4 px-5 py-2.5"
            >
              <Play className="h-4 w-4" />
              <span>Resume</span>
            </button>
          </div>
        )}

        {gameState === 'GAME_OVER' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[oklch(12%_0.01_40/0.88)] p-6 text-center backdrop-blur-[2px]">
            <Trophy className="h-9 w-9 text-[var(--primary)]" />
            <h3 className="mt-2 font-display text-3xl font-semibold">
              Thali Full!
            </h3>
            <p className="mt-1 text-sm text-[var(--muted-foreground)] tabular-nums">
              Final Score:{' '}
              <strong className="text-[var(--primary)]">{score}</strong> · Best:{' '}
              <strong className="text-[var(--foreground)]">
                {Math.max(bestScore, score)}
              </strong>
            </p>
            <button
              type="button"
              onClick={startNewGame}
              className="btn-gold-sm mt-5 px-6 py-2.5"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Play Again</span>
            </button>
          </div>
        )}
      </div>

      {/* Dedicated Large Mobile Left/Right Controls */}
      <div className="flex items-center justify-between gap-3 sm:hidden">
        <button
          type="button"
          onPointerDown={() => {
            stateRef.current.keys.left = true;
          }}
          onPointerUp={() => {
            stateRef.current.keys.left = false;
          }}
          onPointerLeave={() => {
            stateRef.current.keys.left = false;
          }}
          className="flex min-h-[46px] flex-1 items-center justify-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm font-semibold active:border-[var(--primary)]"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Move Left</span>
        </button>
        <button
          type="button"
          onPointerDown={() => {
            stateRef.current.keys.right = true;
          }}
          onPointerUp={() => {
            stateRef.current.keys.right = false;
          }}
          onPointerLeave={() => {
            stateRef.current.keys.right = false;
          }}
          className="flex min-h-[46px] flex-1 items-center justify-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm font-semibold active:border-[var(--primary)]"
        >
          <span>Move Right</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
