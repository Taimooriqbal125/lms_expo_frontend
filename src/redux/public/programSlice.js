import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import PublicService from "../../services/admin/public/PublicService";
import { handleError } from "../../utils/ErrorHandler";

/**
 * Get Public Programs
 * Used for registration and public lookups
 */
export const getPublicPrograms = createAsyncThunk(
    "publicProgram/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await PublicService.getPrograms();
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

const initialState = {
    programs: [],
    loading: false,
    error: null,
};

const programSlice = createSlice({
    name: "publicProgram",
    initialState,
    reducers: {
        clearPublicProgramError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(getPublicPrograms.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getPublicPrograms.fulfilled, (state, action) => {
                state.loading = false;
                state.programs = action.payload?.programs || action.payload || [];
            })
            .addCase(getPublicPrograms.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearPublicProgramError } = programSlice.actions;
export default programSlice.reducer;
