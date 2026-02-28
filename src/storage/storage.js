import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Stored shape:
 * {
 *   value: any,
 *   savedAt: number,
 *   expiresAt: number | null
 * }
 *
 * NOTE:
 * - TTL is used to mark data as stale (isStale).
 * - We DO NOT auto-delete on TTL expiry to avoid blank screens offline.
 * - You can do hard cleanup separately (e.g., delete after 7 days).
 */
export const storage = {
  async set(key, value, ttlMs = null) {
    const now = Date.now();
    const item = {
      value,
      savedAt: now,
      expiresAt: ttlMs ? now + ttlMs : null,
    };
    await AsyncStorage.setItem(key, JSON.stringify(item));
  },

  // Returns { value, savedAt, expiresAt, isStale } OR null
  async get(key) {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;

    try {
      const item = JSON.parse(raw);
      const isExpired = item.expiresAt && Date.now() > item.expiresAt;

      return {
        ...item,
        isStale: !!isExpired,
      };
    } catch (e) {
      // Corrupted storage entry
      await AsyncStorage.removeItem(key);
      return null;
    }
  },

  async remove(key) {
    await AsyncStorage.removeItem(key);
  },

  // Optional: hard cleanup for very old cache (e.g. > 7 days)
  async removeIfOlderThan(key, maxAgeMs) {
    const item = await this.get(key);
    if (!item?.savedAt) return;
    if (Date.now() - item.savedAt > maxAgeMs) {
      await this.remove(key);
    }
  },
};