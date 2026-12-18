import { STORAGE_KEYS } from "./constants.js";

// Each factory owns its own counter through closure state.
export const createIdGenerator = (storage, initialValue = 0, prefix = "RLY") => {
  let current = Math.max(0, Number(initialValue) || 0);
  return () => {
    current += 1;
    storage.setItem(STORAGE_KEYS.idCounter, String(current));
    return `${prefix}-${String(current).padStart(4, "0")}`;
  };
};

export const createPersistentIdGenerator = (storage) => createIdGenerator(
  storage,
  Number(storage.getItem(STORAGE_KEYS.idCounter) || 0),
);
