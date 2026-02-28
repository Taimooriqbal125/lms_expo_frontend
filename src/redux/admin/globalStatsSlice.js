import GlobalServices from "../../services/stats/GlobalServices";
import { KEYS } from "@/storage/keys";
import { storage } from "@/storage/storage";
import { handleError } from "@/utils/ErrorHandler";
import { isOnlineNow } from "@/utils/network";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// TTL examples (adjust as you want)
// For dashboard: you can use 1 day if you want
const STATS_TTL = 24 * 60 * 60 * 1000;   // 1 day
const SUMMARY_TTL = 24 * 60 * 60 * 1000; // 1 day

/**
 * Thunk #1: Hydrate from cache (instant, avoids blank screen)
 * These are simple thunks (not createAsyncThunk) because they only dispatch sync reducers.
 */
export const hydrateGlobalStats = () => async (dispatch) => {
    const cached = await storage.get(KEYS.GLOBAL_STATS);
    if (cached?.value) dispatch(hydrateStats(cached));
};

export const hydrateMySummary = () => async (dispatch) => {
    const cached = await storage.get(KEYS.MY_SUMMARY);
    if (cached?.value) dispatch(hydrateSummary(cached));
};

/**
 * Thunk #2: Fetch from API (online refresh + cache overwrite)
 * If offline, it will reject; UI still has hydrated cache.
 */
export const getGlobalStats = createAsyncThunk(
    "globalStats/getStats",
    async (_, { rejectWithValue }) => {
        try {
            const online = await isOnlineNow();
            if (!online)
                return rejectWithValue(
                    "You are offline. Showing cached data."
                );

            const apiBody = await GlobalServices.getGlobalStats();
            // If your API returns { status, data: {...} } then payload = apiBody.data
            const payload = apiBody?.data ?? apiBody;

            await storage.set(KEYS.GLOBAL_STATS, payload, STATS_TTL);

            return {
                value: payload,
                savedAt: Date.now(),
                isStale: false,
                fromCache: false,
            };
        } catch (error) {
            return rejectWithValue(handleError(error, false));
        }
    }
);

export const getMySummary = createAsyncThunk(
    "globalStats/getSummary",
    async (_, { rejectWithValue }) => {
        try {
            const online = await isOnlineNow();
            if (!online)
                return rejectWithValue(
                    "You are offline. Showing cached data."
                );

            const apiBody = await GlobalServices.getMySummary();
            const payload = apiBody?.data ?? apiBody;

            await storage.set(KEYS.MY_SUMMARY, payload, SUMMARY_TTL);

            return {
                value: payload,
                savedAt: Date.now(),
                isStale: false,
                fromCache: false,
            };
        } catch (error) {
            return rejectWithValue(handleError(error, false));
        }
    }
);

const initialState = {
    stats: null,
    summary: null,
    loading: false,
    error: null,

    // cache indicators
    fromCache: false,
    isStale: false,
    lastUpdated: null,
};

const globalStatsSlice = createSlice({
    name: "globalStats",
    initialState,
    reducers: {
        clearStatsError: (state) => {
            state.error = null;
        },

        // Hydrate reducers (cache -> redux)
        hydrateStats: (state, action) => {
            state.stats = action.payload.value;
            state.fromCache = true;
            state.isStale = !!action.payload.isStale;
            state.lastUpdated = action.payload.savedAt ?? null;
            // Don't touch loading here; cache is instant
        },

        hydrateSummary: (state, action) => {
            state.summary = action.payload.value;
            state.fromCache = true;
            state.isStale = !!action.payload.isStale;
            state.lastUpdated = action.payload.savedAt ?? null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Global Stats API
            .addCase(getGlobalStats.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getGlobalStats.fulfilled, (state, action) => {
                state.loading = false;
                state.stats = action.payload.value;
                state.fromCache = false;
                state.isStale = false;
                state.lastUpdated = action.payload.savedAt;
            })
            .addCase(getGlobalStats.rejected, (state, action) => {
                state.loading = false;
                // Keep cache content on screen, just set the error string
                state.error = action.payload || "Failed to fetch stats";
            })

            // Summary API
            .addCase(getMySummary.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getMySummary.fulfilled, (state, action) => {
                state.loading = false;
                state.summary = action.payload.value;
                state.fromCache = false;
                state.isStale = false;
                state.lastUpdated = action.payload.savedAt;
            })
            .addCase(getMySummary.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Failed to fetch summary";
            })

        // If you have auth logout action, you can reset:
        // .addCase("auth/logout/fulfilled", () => initialState);
    },
});

export const {
    clearStatsError,
    hydrateStats,
    hydrateSummary,
} = globalStatsSlice.actions;

export default globalStatsSlice.reducer;