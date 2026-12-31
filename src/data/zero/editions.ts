import first from "./championship.json";
import second from "./championship2.json";

export type Match = { id: string; games: number; wins: number; draws: number; losses: number; score: number; low: number; high: number; first: number; second: number; pairs: number[]; sims: number[] | null };
export type Edition = "i" | "ii";
/** The two championships. The first stays as it was played: its players, its openings, its games. */
export const EDITIONS: Record<Edition, { name: string; player: string; href: string; present: string; files: string; matches: Match[] }> = {
	i: { name: "Championship I", player: "Zero", href: "/zero/championship/i", present: "/zero/championship/i/present", files: "/zero/championship/", matches: first },
	ii: { name: "Championship II", player: "Zero III", href: "/zero/championship/ii", present: "/zero/championship/present", files: "/zero/iii/", matches: second },
};
export const match = (edition: Edition, id: string) => EDITIONS[edition].matches.find((m) => m.id === id) as Match;
