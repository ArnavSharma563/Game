import {SavedRecords} from './types';

const STORAGE_KEY = 'air_trump_golden_throne_v1';

const DEFAULT_RECORDS: SavedRecords = {
  unlimitedBest: 0,
  campaignBest: 0,
  campaignClears: 0,
  muted: false,
};

export function loadRecords(): SavedRecords {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {...DEFAULT_RECORDS};
    const parsed = JSON.parse(raw) as Partial<SavedRecords>;
    return {
      unlimitedBest: typeof parsed.unlimitedBest === 'number' ? parsed.unlimitedBest : 0,
      campaignBest: typeof parsed.campaignBest === 'number' ? parsed.campaignBest : 0,
      campaignClears: typeof parsed.campaignClears === 'number' ? parsed.campaignClears : 0,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    };
  } catch {
    return {...DEFAULT_RECORDS};
  }
}

export function saveRecords(records: SavedRecords): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}
