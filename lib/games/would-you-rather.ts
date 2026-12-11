import { dilemmas, type Dilemma, type WouldYouRatherCategory } from "../data/would-you-rather";
import { shuffle } from "./shuffle";

export const WOULD_YOU_RATHER_SESSION_LENGTH = 20;

export interface WouldYouRatherSession {
  category: WouldYouRatherCategory;
  deck: readonly Dilemma[];
  index: number;
  phase: "playing" | "complete" | "ended";
}

export type WouldYouRatherAction =
  | { type: "next" | "skip"; expectedId: string }
  | { type: "end" };

export function startWouldYouRather(category: WouldYouRatherCategory, random = Math.random): WouldYouRatherSession {
  const pool = category === "mixed" ? [...dilemmas.funny, ...dilemmas.hard] : dilemmas[category];
  return { category, deck: shuffle(pool, random).slice(0, WOULD_YOU_RATHER_SESSION_LENGTH), index: 0, phase: "playing" };
}

export function wouldYouRatherReducer(state: WouldYouRatherSession, action: WouldYouRatherAction): WouldYouRatherSession {
  if (state.phase !== "playing") return state;
  if (action.type === "end") return { ...state, phase: "ended" };
  if (state.deck[state.index].id !== action.expectedId) return state;
  return state.index + 1 === state.deck.length
    ? { ...state, phase: "complete" }
    : { ...state, index: state.index + 1 };
}
