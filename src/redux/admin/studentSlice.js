import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import StudentService from "../../services/student/StudentService";
import { handleError } from "../../utils/ErrorHandler";

/**
 * ============================
 * Async Thunks
 * ============================
 */

export const registerStudent = createAsyncThunk(
    "student/register",
    async (studentData, { rejectWithValue }) => {
        try {
            return await StudentService.registerStudent(studentData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const getAllStudents = createAsyncThunk(
    "student/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await StudentService.getAllStudents();
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const getStudent = createAsyncThunk(
    "student/getById",
    async (userId, { rejectWithValue }) => {
        try {
            return await StudentService.getStudent(userId);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const updateStudent = createAsyncThunk(
    "student/update",
    async ({ userId, studentData }, { rejectWithValue }) => {
        try {
            return await StudentService.updateStudent(userId, studentData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const deleteStudent = createAsyncThunk(
    "student/delete",
    async (userId, { rejectWithValue }) => {
        try {
            await StudentService.deleteStudent(userId);
            return userId;
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const toggleStudentStatus = createAsyncThunk(
    "student/toggleStatus",
    async ({ userId, status }, { rejectWithValue }) => {
        try {
            return await StudentService.toggleStudentStatus(userId, status);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

/**
 * ============================
 * Initial State
 * ============================
 */
const initialState = {
    students: [],
    selectedStudent: null,
    loading: false,
    error: null,
    message: null,
};

/**
 * ============================
 * Slice
 * ============================
 */
const studentSlice = createSlice({
    name: "student",
    initialState,
    reducers: {
        clearStudentError: (state) => {
            state.error = null;
        },
        clearStudentMessage: (state) => {
            state.message = null;
        },
        setSelectedStudent: (state, action) => {
            state.selectedStudent = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            // Register Student
            .addCase(registerStudent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(registerStudent.fulfilled, (state, action) => {
                state.loading = false;
                state.students.push(action.payload);
                state.message = "Student registered successfully";
            })
            .addCase(registerStudent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Get All Students
            .addCase(getAllStudents.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getAllStudents.fulfilled, (state, action) => {
                state.loading = false;
                state.students = action.payload;
            })
            .addCase(getAllStudents.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Get Student by ID
            .addCase(getStudent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getStudent.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedStudent = action.payload;
            })
            .addCase(getStudent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Update Student
            .addCase(updateStudent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateStudent.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.students.findIndex(
                    (s) => s.userId === action.payload.userId
                );
                if (index !== -1) {
                    state.students[index] = action.payload;
                }
                state.message = "Student updated successfully";
            })
            .addCase(updateStudent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Delete Student
            .addCase(deleteStudent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteStudent.fulfilled, (state, action) => {
                state.loading = false;
                state.students = state.students.filter(
                    (s) => s.userId !== action.payload
                );
                state.message = "Student deleted successfully";
            })
            .addCase(deleteStudent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Toggle Student Status
            .addCase(toggleStudentStatus.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(toggleStudentStatus.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.students.findIndex(
                    (s) => s.userId === action.payload.userId
                );
                if (index !== -1) {
                    state.students[index] = action.payload;
                }
                state.message = "Student status updated successfully";
            })
            .addCase(toggleStudentStatus.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearStudentError, clearStudentMessage, setSelectedStudent } =
    studentSlice.actions;

export default studentSlice.reducer;
