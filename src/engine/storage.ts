import { DEFAULT_CARD_STATE } from '../data/fut16Presets';
import { cardStateSchema, type CardState } from '../schemas/cardSchema';

const STORAGE_KEY = 'fut16-card-studio:state:v2';

export function loadPersistedCardState(): CardState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_CARD_STATE;
    }
    const parsedJson: unknown = JSON.parse(raw);
    const result = cardStateSchema.safeParse(parsedJson);
    if (result.success) {
      return result.data;
    }
    return DEFAULT_CARD_STATE;
  } catch {
    return DEFAULT_CARD_STATE;
  }
}

export function persistCardState(state: CardState): void {
  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    try {
      const lightweight: CardState = {
        ...state,
        photo: { ...state.photo, dataUrl: null },
        nation: state.nation.kind === 'upload' ? DEFAULT_CARD_STATE.nation : state.nation,
        club: state.club.kind === 'upload' ? DEFAULT_CARD_STATE.club : state.club,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lightweight));
    } catch {
      // Storage unavailable (private browsing or quota restricted)
    }
  }
}

export function clearPersistedCardState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage unavailability
  }
}
