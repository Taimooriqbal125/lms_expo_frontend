import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import ProgramService from "../../services/program/ProgramService";
import { handleError } from "../../utils/ErrorHandler";

/**
 * ============================
 * Async Thunks
 * ============================
 */

// Get All Programs
export const getAllPrograms = createAsyncThunk(
    "program/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await ProgramService.getAllPrograms();
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Get Single Program by ID
export const getProgramById = createAsyncThunk(
    "program/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await ProgramService.getProgramById(id);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Create Program
export const createProgram = createAsyncThunk(
    "program/create",
    async (programData, { rejectWithValue }) => {
        try {
            return await ProgramService.createProgram(programData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Update Program
export const updateProgram = createAsyncThunk(
    "program/update",
    async ({ id, updatedData }, { rejectWithValue }) => {
        try {
            return await ProgramService.updateProgram(id, updatedData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Delete Program
export const deleteProgram = createAsyncThunk(
    "program/delete",
    async (id, { rejectWithValue }) => {
        try {
            await ProgramService.deleteProgram(id);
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
    programs: [],
    selectedProgram: null,
    loading: false,
    error: null,
    message: null,
};

const programSlice = createSlice({
    name: "program",
    initialState,
    reducers: {
        clearProgramErrors: (state) => {
            state.error = null;
        },
        clearProgramMessage: (state) => {
            state.message = null;
        },
        setSelectedProgram: (state, action) => {
            state.selectedProgram = action.payload;
        },
        clearSelectedProgram: (state) => {
            state.selectedProgram = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // ===== Get All Programs =====
            .addCase(getAllPrograms.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getAllPrograms.fulfilled, (state, action) => {
                state.loading = false;
                state.programs = action.payload;
            })
            .addCase(getAllPrograms.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ===== Get Single Program =====
            .addCase(getProgramById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getProgramById.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedProgram = action.payload;
            })
            .addCase(getProgramById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ===== Create Program =====
            .addCase(createProgram.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createProgram.fulfilled, (state, action) => {
                state.loading = false;
                state.programs.push(action.payload);
                state.message = "Program created successfully";
            })
            .addCase(createProgram.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ===== Update Program =====
            .addCase(updateProgram.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateProgram.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.programs.findIndex((p) => p.id === action.payload.id);
                if (index !== -1) {
                    state.programs[index] = action.payload;
                }
                state.selectedProgram = action.payload;
                state.message = "Program updated successfully";
            })
            .addCase(updateProgram.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ===== Delete Program =====
            .addCase(deleteProgram.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteProgram.fulfilled, (state, action) => {
                state.loading = false;
                state.programs = state.programs.filter((p) => p.id !== action.payload);
                state.message = "Program deleted successfully";
            })
            .addCase(deleteProgram.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const {
    clearProgramErrors,
    clearProgramMessage,
    setSelectedProgram,
    clearSelectedProgram,
} = programSlice.actions;

export default programSlice.reducer;
