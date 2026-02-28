import EnrollmentService from "@/services/enrollment/EnrollmentService";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";


/* ======================================================
   Initial State
====================================================== */

const initialState = {
  enrollments: [],
  enrollment: null,
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: null,
};

/* ======================================================
   Async Thunks
====================================================== */

// Enroll Student
export const enrollStudent = createAsyncThunk(
  "enrollment/enrollStudent",
  async ({ courseId, studentUserId, academicTermId }, thunkAPI) => {
    try {
      return await EnrollmentService.enrollStudent(courseId, studentUserId, academicTermId);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// Get All Enrollments (Admin)
export const getAllEnrollments = createAsyncThunk(
  "enrollment/getAllEnrollments",
  async (_, thunkAPI) => {
    try {
      return await EnrollmentService.getAllEnrollments();
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// Get My Enrollments (Student)
export const getMyEnrollments = createAsyncThunk(
  "enrollment/getMyEnrollments",
  async (_, thunkAPI) => {
    try {
      return await EnrollmentService.getMyEnrollments();
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// Update Enrollment Status (Admin)
export const updateEnrollmentStatus = createAsyncThunk(
  "enrollment/updateEnrollmentStatus",
  async ({ id, status }, thunkAPI) => {
    try {
      return await EnrollmentService.updateEnrollmentStatus(id, { status });
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// Drop Enrollment
export const dropEnrollment = createAsyncThunk(
  "enrollment/dropEnrollment",
  async (id, thunkAPI) => {
    try {
      await EnrollmentService.dropEnrollment(id);
      return id; // return id to remove from state
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

/* ======================================================
   Slice
====================================================== */

const enrollmentSlice = createSlice({
  name: "enrollment",
  initialState,
  reducers: {
    resetEnrollmentState: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    builder

      /* ================= ENROLL ================= */

      .addCase(enrollStudent.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(enrollStudent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.enrollment = action.payload; // Direct payload
        state.enrollments.push(action.payload);
      })
      .addCase(enrollStudent.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      /* ================= GET ALL ================= */

      .addCase(getAllEnrollments.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllEnrollments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.enrollments = action.payload; // Direct payload
      })
      .addCase(getAllEnrollments.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      /* ================= GET MY ================= */

      .addCase(getMyEnrollments.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getMyEnrollments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.enrollments = action.payload; // Direct payload
      })
      .addCase(getMyEnrollments.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      /* ================= UPDATE ================= */

      .addCase(updateEnrollmentStatus.fulfilled, (state, action) => {
        state.isSuccess = true;
        const updated = action.payload; // Direct payload

        state.enrollments = state.enrollments.map((item) =>
          item.id === updated.id ? updated : item
        );
      })

      /* ================= DROP ================= */

      .addCase(dropEnrollment.fulfilled, (state, action) => {
        state.isSuccess = true;
        state.enrollments = state.enrollments.filter(
          (item) => item.id !== action.payload
        );
      });
  },
});

export const { resetEnrollmentState } = enrollmentSlice.actions;
export default enrollmentSlice.reducer;
