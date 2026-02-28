import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import academicTermService from "../../services/acadamicterm/TermService";
import { handleError } from "../../utils/ErrorHandler";

/**
 * ============================
 * Async Thunks
 * ============================
 */

// Get All Academic Terms
export const getAllTerms = createAsyncThunk(
    "term/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await academicTermService.getAllTerms();
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Get Single Term by ID
export const getTermById = createAsyncThunk(
    "term/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await academicTermService.getTerm(id);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Create Academic Term
export const createTerm = createAsyncThunk(
    "term/create",
    async (termData, { rejectWithValue }) => {
        try {
            return await academicTermService.createTerm(termData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Update Academic Term
export const updateTerm = createAsyncThunk(
    "term/update",
    async ({ id, termData }, { rejectWithValue }) => {
        try {
            return await academicTermService.updateTerm(id, termData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Delete Academic Term
export const deleteTerm = createAsyncThunk(
    "term/delete",
    async (id, { rejectWithValue }) => {
        try {
            await academicTermService.deleteTerm(id);
            return id;
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

/**
 * ============================
 * Slice
 * ============================
 */

const initialState = {
    terms: [],
    selectedTerm: null,
    loading: false,
    error: null,
    message: null,
};

const termSlice = createSlice({
    name: "term",
    initialState,
    reducers: {
        clearTermErrors: (state) => {
            state.error = null;
        },
        clearTermMessage: (state) => {
            state.message = null;
        },
        setSelectedTerm: (state, action) => {
            state.selectedTerm = action.payload;
        },
        clearSelectedTerm: (state) => {
            state.selectedTerm = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // ===== Get All Terms =====
            .addCase(getAllTerms.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getAllTerms.fulfilled, (state, action) => {
                state.loading = false;
                state.terms = action.payload;
            })
            .addCase(getAllTerms.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ===== Get Single Term =====
            .addCase(getTermById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getTermById.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedTerm = action.payload;
            })
            .addCase(getTermById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ===== Create Term =====
            .addCase(createTerm.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createTerm.fulfilled, (state, action) => {
                state.loading = false;
                state.terms.push(action.payload);
                state.message = "Academic term created successfully";
            })
            .addCase(createTerm.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ===== Update Term =====
            .addCase(updateTerm.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateTerm.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.terms.findIndex((t) => t.id === action.payload.id);
                if (index !== -1) {
                    state.terms[index] = action.payload;
                }
                state.selectedTerm = action.payload;
                state.message = "Academic term updated successfully";
            })
            .addCase(updateTerm.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ===== Delete Term =====
            .addCase(deleteTerm.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteTerm.fulfilled, (state, action) => {
                state.loading = false;
                state.terms = state.terms.filter((t) => t.id !== action.payload);
                state.message = "Academic term deleted successfully";
            })
            .addCase(deleteTerm.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const {
    clearTermErrors,
    clearTermMessage,
    setSelectedTerm,
    clearSelectedTerm,
} = termSlice.actions;

export default termSlice.reducer;
