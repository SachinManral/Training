import { STORAGE_KEYS } from "../utils/constants.js";

export const safeParse = (raw, fallback) => {
  try { return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
};

export class StorageService {
  constructor(storage = window.localStorage) { this.storage = storage; }
  read(key, fallback = []) { return safeParse(this.storage.getItem(key), fallback); }
  write(key, value) { this.storage.setItem(key, JSON.stringify(value)); }
  getTickets() { return this.read(STORAGE_KEYS.tickets, null); }
  saveTickets(tickets) { this.write(STORAGE_KEYS.tickets, tickets); }
  getActivity() { return this.read(STORAGE_KEYS.activity, []); }
  saveActivity(activity) { this.write(STORAGE_KEYS.activity, activity); }
  getImportedExternalIds() { return this.read(STORAGE_KEYS.importedExternalIds, []); }
  saveImportedExternalIds(ids) { this.write(STORAGE_KEYS.importedExternalIds, ids); }
  clearAll() { Object.values(STORAGE_KEYS).forEach((key) => this.storage.removeItem(key)); }
}
