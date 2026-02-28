import { KEYS } from "@/storage/keys";
import { storage } from "@/storage/storage";
import { isOnlineNow } from "@/utils/network";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import CourseService from "../../services/courses/CoursesService";
import { handleError } from "../../utils/ErrorHandler";

/**
 * ============================
 * Async Thunks
 * ============================
 */

export const getAllCourses = createAsyncThunk(
    "courses/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await CourseService.getAllCourses();
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const getCourseById = createAsyncThunk(
    "courses/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await CourseService.getCourseById(id);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const getDepartmentCourses = createAsyncThunk(
    "courses/getDepartment",
    async (_, { rejectWithValue }) => {
        try {
            return await CourseService.getDepartmentCourses();
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const createCourse = createAsyncThunk(
    "courses/create",
    async (courseData, { rejectWithValue }) => {
        try {
            return await CourseService.createCourse(courseData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const updateCourse = createAsyncThunk(
    "courses/update",
    async ({ id, updatedData }, { rejectWithValue }) => {
        try {
            return await CourseService.updateCourse(id, updatedData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const deleteCourse = createAsyncThunk(
    "courses/delete",
    async (id, { rejectWithValue }) => {
        try {
            await CourseService.deleteCourse(id);
            return id;
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const assignInstructor = createAsyncThunk(
    "courses/assignInstructor",
    async ({ courseId, instructorUserId }, { rejectWithValue }) => {
        try {
            return await CourseService.assignInstructor(courseId, instructorUserId);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const removeInstructor = createAsyncThunk(
    "courses/removeInstructor",
    async ({ courseId, instructorUserId }, { rejectWithValue }) => {
        try {
            await CourseService.removeInstructor(courseId, instructorUserId);
            return { courseId, instructorUserId };
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// ─── Offline-aware instructor courses thunks ────────────────────────────────

const INSTRUCTOR_COURSES_TTL = 24 * 60 * 60 * 1000; // 1 day

/**
 * Thunk #1 – Hydrate immediately from AsyncStorage (no blank screen).
 * Not a createAsyncThunk because it only dispatches a sync reducer.
 */
export const hydrateInstructorCourses = () => async (dispatch) => {
    const cached = await storage.get(KEYS.GET_COURSE_CONTENT);
    if (cached?.value) dispatch(hydrateInstructorCoursesState(cached));
};

/**
 * Thunk #2 – Fetch from API when online; persist to cache on success.
 * If offline → rejectWithValue with a plain string (safe for .toLowerCase()).
 */
export const getInstructorCourses = createAsyncThunk(
    "courses/getInstructor",
    async (_, { rejectWithValue }) => {
        try {
            const online = await isOnlineNow();
            if (!online)
                return rejectWithValue("You are offline. Showing cached data.");

            const result = await CourseService.getInstructorCourses();
            // Normalise: some endpoints wrap in { data: [...] }
            const payload = result?.data ?? result ?? [];

            await storage.set(KEYS.GET_COURSE_CONTENT, payload, INSTRUCTOR_COURSES_TTL);

            return {
                value: payload,
                savedAt: Date.now(),
                isStale: false,
                fromCache: false,
            };
        } catch (error) {
            // showToastFlag = false → ErrorHandler skips its own toast;
            // the screen renders the error via its own useEffect.
            return rejectWithValue(handleError(error, false));
        }
    }
);

/**
 * ============================
 * Courses Slice
 * ============================
 */

const initialState = {
    courses: [],
    departmentCourses: [],
    instructorCourses: [],
    selectedCourse: null,
    loading: false,
    error: null,
    message: null,

    // Instructor-courses cache indicators
    fromCache: false,
    isStale: false,
    lastUpdated: null,
};

const coursesSlice = createSlice({
    name: "courses",
    initialState,
    reducers: {
        clearCourseMessage: (state) => {
            state.message = null;
        },
        clearCourseError: (state) => {
            state.error = null;
        },
        setSelectedCourse: (state, action) => {
            state.selectedCourse = action.payload;
        },

        // Cache → Redux (instant, no loading state touch)
        hydrateInstructorCoursesState: (state, action) => {
            state.instructorCourses = action.payload.value ?? [];
            state.fromCache = true;
            state.isStale = !!action.payload.isStale;
            state.lastUpdated = action.payload.savedAt ?? null;
        },
    },
    extraReducers: (builder) => {
        builder

            // GET ALL
            .addCase(getAllCourses.fulfilled, (state, action) => {
                state.loading = false;
                state.courses = action.payload || [];
            })

            // GET BY ID
            .addCase(getCourseById.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedCourse = action.payload;
            })

            // GET DEPARTMENT COURSES
            .addCase(getDepartmentCourses.fulfilled, (state, action) => {
                state.loading = false;
                state.departmentCourses = action.payload?.data?.courses || action.payload || [];
            })

            // ── INSTRUCTOR COURSES – explicit cases (offline-aware) ──
            .addCase(getInstructorCourses.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getInstructorCourses.fulfilled, (state, action) => {
                state.loading = false;
                state.instructorCourses = action.payload.value ?? [];
                state.fromCache = false;
                state.isStale = false;
                state.lastUpdated = action.payload.savedAt;
            })
            .addCase(getInstructorCourses.rejected, (state, action) => {
                state.loading = false;
                // Cache content stays in instructorCourses; just flag the error
                state.error = action.payload || "Failed to fetch courses";
            })

            // CREATE
            .addCase(createCourse.fulfilled, (state, action) => {
                state.loading = false;
                state.courses.push(action.payload);
                state.message = "Course created successfully";
            })

            // UPDATE
            .addCase(updateCourse.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.courses.findIndex((c) => c.id === action.payload.id);
                if (index !== -1) {
                    state.courses[index] = action.payload;
                }
                if (state.selectedCourse?.id === action.payload.id) {
                    state.selectedCourse = action.payload;
                }
                state.message = "Course updated successfully";
            })

            // DELETE
            .addCase(deleteCourse.fulfilled, (state, action) => {
                state.loading = false;
                state.courses = state.courses.filter((c) => c.id !== action.payload);
                state.message = "Course deleted successfully";
            })

            // ASSIGN INSTRUCTOR
            .addCase(assignInstructor.fulfilled, (state) => {
                state.loading = false;
                state.message = "Instructor assigned successfully";
            })

            // REMOVE INSTRUCTOR
            .addCase(removeInstructor.fulfilled, (state) => {
                state.loading = false;
                state.message = "Instructor removed successfully";
            })

            // ── Generic pending/rejected matchers for all OTHER thunks ──
            // Exclude getInstructor because it has explicit cases above.
            .addMatcher(
                (action) =>
                    action.type.startsWith("courses/") &&
                    action.type.endsWith("/pending") &&
                    action.type !== "courses/getInstructor/pending",
                (state) => {
                    state.loading = true;
                    state.error = null;
                }
            )
            .addMatcher(
                (action) =>
                    action.type.startsWith("courses/") &&
                    action.type.endsWith("/rejected") &&
                    action.type !== "courses/getInstructor/rejected",
                (state, action) => {
                    state.loading = false;
                    state.error = action.payload || "An unexpected error occurred";
                }
            );
    },
});

export const {
    clearCourseMessage,
    clearCourseError,
    setSelectedCourse,
    hydrateInstructorCoursesState,
} = coursesSlice.actions;

export default coursesSlice.reducer;
