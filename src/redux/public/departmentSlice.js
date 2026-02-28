import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import PublicService from "../../services/admin/public/PublicService";
import { handleError } from "../../utils/ErrorHandler";

/**
 * Get Public Departments
 * Used for registration and public lookups
 */
export const getPublicDepartments = createAsyncThunk(
    "publicDepartment/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await PublicService.getDepartments();
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

const initialState = {
    departments: [],
    loading: false,
    error: null,
};

const departmentSlice = createSlice({
    name: "publicDepartment",
    initialState,
    reducers: {
        clearPublicDeptError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(getPublicDepartments.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getPublicDepartments.fulfilled, (state, action) => {
                state.loading = false;
                state.departments = action.payload || [];
                console.log("departments", state.departments); 
            })
            .addCase(getPublicDepartments.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearPublicDeptError } = departmentSlice.actions;
export default departmentSlice.reducer;
