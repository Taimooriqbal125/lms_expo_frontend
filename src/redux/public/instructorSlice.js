import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import PublicService from "../../services/admin/public/PublicService";
import { handleError } from "../../utils/ErrorHandler";

/**
 * Register Instructor
 * Uses PublicService.registerInstructor
 */
export const registerInstructor = createAsyncThunk(
    "publicInstructor/register",
    async (instructorData, { rejectWithValue }) => {
        try {
            return await PublicService.registerInstructor(instructorData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

const initialState = {
    loading: false,
    error: null,
    instructor: null,
};

const instructorSlice = createSlice({
    name: "publicInstructor",
    initialState,
    reducers: {
        clearInstructorError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(registerInstructor.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(registerInstructor.fulfilled, (state, action) => {
                state.loading = false;
                state.instructor = action.payload.instructor;
            })
            .addCase(registerInstructor.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearInstructorError } = instructorSlice.actions;
export default instructorSlice.reducer;
