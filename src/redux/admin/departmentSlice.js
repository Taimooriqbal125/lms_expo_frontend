import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import AdminDepartmentService from "../../services/admin/AdminDepartmentService";
import { handleError } from "../../utils/ErrorHandler";

/**
 * ============================
 * Async Thunks
 * ============================
 */

// Get All Departments
export const getAllDepartments = createAsyncThunk(
    "department/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await AdminDepartmentService.getAllDepartments();
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Create Department
export const createDepartment = createAsyncThunk(
    "department/create",
    async (departmentData, { rejectWithValue }) => {
        try {
            return await AdminDepartmentService.createDepartment(departmentData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Update Department
export const updateDepartment = createAsyncThunk(
    "department/update",
    async ({ departmentId, departmentData }, { rejectWithValue }) => {
        try {
            return await AdminDepartmentService.updateDepartment(departmentId, departmentData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Assign HOD to Department
export const assignHOD = createAsyncThunk(
    "department/assignHOD",
    async ({ departmentId, instructorUserId }, { rejectWithValue }) => {
        try {
            return await AdminDepartmentService.assignHOD(departmentId, instructorUserId);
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
    departments: [],
    selectedDepartment: null,
    loading: false,
    error: null,
    message: null,
};

const departmentSlice = createSlice({
    name: "department",
    initialState,
    reducers: {
        clearDepartmentError: (state) => {
            state.error = null;
        },
        clearDepartmentMessage: (state) => {
            state.message = null;
        },
        setSelectedDepartment: (state, action) => {
            state.selectedDepartment = action.payload;
        },
        clearSelectedDepartment: (state) => {
            state.selectedDepartment = null;
        },
    },
    extraReducers: (builder) => {
        builder

            // ===== Get All Departments =====
            .addCase(getAllDepartments.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getAllDepartments.fulfilled, (state, action) => {
                state.loading = false;
                state.departments = action.payload;
            })
            .addCase(getAllDepartments.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ===== Create Department =====
            .addCase(createDepartment.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createDepartment.fulfilled, (state, action) => {
                state.loading = false;
                state.departments.push(action.payload);
                state.message = "Department created successfully";
            })
            .addCase(createDepartment.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ===== Update Department =====
            .addCase(updateDepartment.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateDepartment.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.departments.findIndex(
                    (dept) => dept.id === action.payload.id
                );
                if (index !== -1) {
                    state.departments[index] = action.payload;
                }
                state.message = "Department updated successfully";
            })
            .addCase(updateDepartment.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ===== Assign HOD =====
            .addCase(assignHOD.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(assignHOD.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.departments.findIndex(
                    (dept) => dept.id === action.payload.id
                );
                if (index !== -1) {
                    state.departments[index] = action.payload;
                }
                state.message = "HOD assigned successfully";
            })
            .addCase(assignHOD.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const {
    clearDepartmentError,
    clearDepartmentMessage,
    setSelectedDepartment,
    clearSelectedDepartment,
} = departmentSlice.actions;

export default departmentSlice.reducer;
