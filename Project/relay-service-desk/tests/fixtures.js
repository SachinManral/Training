import { StorageService } from "../src/services/storage.js";

export class MemoryStorage {
  constructor(seed = {}) { this.values = new Map(Object.entries(seed)); }
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}

export const createTestStorage = () => {
  const raw = new MemoryStorage();
  return { raw, service: new StorageService(raw) };
};

export const validPayload = (overrides = {}) => ({
  title: "Cannot access team VPN",
  description: "The team VPN rejects the sign-in request after the latest certificate update.",
  requester: "Aarav Mehta",
  category: "Network",
  priority: "High",
  assignee: "Maya Chen",
  ...overrides,
});
