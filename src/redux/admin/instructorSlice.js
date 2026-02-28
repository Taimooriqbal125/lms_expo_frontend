import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import InstructorService from "../../services/instructor/InstructorService";
import { handleError } from "../../utils/ErrorHandler";

/**
 * ============================
 * Async Thunks
 * ============================
 */

// Get All Instructors
export const getAllInstructors = createAsyncThunk(
    "instructor/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await InstructorService.getAllInstructors();
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Update Instructor
export const updateInstructor = createAsyncThunk(
    "instructor/update",
    async ({ userId, updatedData }, { rejectWithValue }) => {
        try {
            return await InstructorService.updateInstructor(userId, updatedData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Delete Instructor
export const deleteInstructor = createAsyncThunk(
    "instructor/delete",
    async (userId, { rejectWithValue }) => {
        try {
            await InstructorService.deleteInstructor(userId);
            return userId; // Return the ID to remove from state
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
    instructors: [],
    selectedInstructor: null,
    loading: false,
    error: null,
    message: null,
};

const instructorSlice = createSlice({
    name: "instructor",
    initialState,
    reducers: {
        clearInstructorError: (state) => {
            state.error = null;
        },
        clearInstructorMessage: (state) => {
            state.message = null;
        },
        setSelectedInstructor: (state, action) => {
            state.selectedInstructor = action.payload;
        },
        clearSelectedInstructor: (state) => {
            state.selectedInstructor = null;
        },
    },
    extraReducers: (builder) => {
        builder

            // ===== Get All Instructors =====
            .addCase(getAllInstructors.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getAllInstructors.fulfilled, (state, action) => {
                state.loading = false;
                state.instructors = action.payload;
            })
            .addCase(getAllInstructors.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ===== Update Instructor =====
            .addCase(updateInstructor.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateInstructor.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.instructors.findIndex(
                    (inst) => inst.id === action.payload.id
                );
                if (index !== -1) {
                    state.instructors[index] = action.payload;
                }
                state.message = "Instructor updated successfully";
            })
            .addCase(updateInstructor.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ===== Delete Instructor =====
            .addCase(deleteInstructor.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteInstructor.fulfilled, (state, action) => {
                state.loading = false;
                state.instructors = state.instructors.filter(
                    (inst) => inst.userId !== action.payload
                );
                state.message = "Instructor deleted successfully";
            })
            .addCase(deleteInstructor.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const {
    clearInstructorError,
    clearInstructorMessage,
    setSelectedInstructor,
    clearSelectedInstructor,
} = instructorSlice.actions;

export default instructorSlice.reducer;
