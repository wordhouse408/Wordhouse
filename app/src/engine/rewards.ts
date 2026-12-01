import { XP_PER_LEVEL } from './rules';

// One wallet. Spending changes what you hold, never the lifetime totals, so the learning record stays visible.
export interface Wallet {
  coins: number;
  bricks: number;
  xp: number;
  earned: { coins: number; bricks: number; xp: number }; // lifetime totals, never reduced
  paid: Record<string, true>; // event ids already rewarded
}

export const emptyWallet = (): Wallet => ({ coins: 0, bricks: 0, xp: 0, earned: { coins: 0, bricks: 0, xp: 0 }, paid: {} });

export type Amount = Partial<Record<'coins' | 'bricks' | 'xp', number>>;

/** Pay a reward once per event id. Paying the same id again changes nothing. */
export function pay(w: Wallet, eventId: string, amount: Amount): { wallet: Wallet; paid: boolean } {
  if (w.paid[eventId]) return { wallet: w, paid: false };
  const c = amount.coins ?? 0, b = amount.bricks ?? 0, x = amount.xp ?? 0;
  return {
    paid: true,
    wallet: {
      coins: w.coins + c,
      bricks: w.bricks + b,
      xp: w.xp + x,
      earned: { coins: w.earned.coins + c, bricks: w.earned.bricks + b, xp: w.earned.xp + x },
      paid: { ...w.paid, [eventId]: true },
    },
  };
}

/** Spend coins or bricks. Refused (null) if there is not enough. Lifetime totals do not change. */
export function spend(w: Wallet, amount: Amount): Wallet | null {
  const c = amount.coins ?? 0, b = amount.bricks ?? 0;
  if (c > w.coins || b > w.bricks) return null;
  return { ...w, coins: w.coins - c, bricks: w.bricks - b };
}

export const xpLevel = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;
