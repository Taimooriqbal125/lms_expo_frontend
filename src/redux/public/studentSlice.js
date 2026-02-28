import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import PublicService from "../../services/admin/public/PublicService";
import { handleError } from "../../utils/ErrorHandler";

/**
 * Register Student
 * Uses PublicService.registerStudent
 */
export const registerStudent = createAsyncThunk(
    "publicStudent/register",
    async (studentData, { rejectWithValue }) => {
        try {
            return await PublicService.registerStudent(studentData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

const initialState = {
    loading: false,
    error: null,
    student: null,
};

const studentSlice = createSlice({
    name: "publicStudent",
    initialState,
    reducers: {
        clearStudentError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(registerStudent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(registerStudent.fulfilled, (state, action) => {
                state.loading = false;
                state.student = action.payload.student || action.payload.data?.student;
            })
            .addCase(registerStudent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearStudentError } = studentSlice.actions;
export default studentSlice.reducer;
