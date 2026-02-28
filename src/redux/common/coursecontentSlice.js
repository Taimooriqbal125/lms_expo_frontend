import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { handleError } from "../../utils/ErrorHandler";
import CourseContentService from "@/services/coursecontent/CourseContentService";

/**
 * ============================
 * Async Thunks
 * ============================
 */

// Upload Content
export const uploadContent = createAsyncThunk(
    "courseContent/upload",
    async (data, { rejectWithValue }) => {
        try {
            return await CourseContentService.uploadContent(data);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Get Course Content
export const getCourseContent = createAsyncThunk(
    "courseContent/get",
    async (courseId, { rejectWithValue }) => {
        try {
            return await CourseContentService.getCourseContent(courseId);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Delete Content
export const deleteContent = createAsyncThunk(
    "courseContent/delete",
    async (contentId, { rejectWithValue }) => {
        try {
            await CourseContentService.deleteContent(contentId);
            return contentId;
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
    contents: [],
    loading: false,
    error: null,
    message: null,
};

const courseContentSlice = createSlice({
    name: "courseContent",
    initialState,
    reducers: {
        clearContentError: (state) => {
            state.error = null;
        },
        clearContentMessage: (state) => {
            state.message = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Upload
            .addCase(uploadContent.fulfilled, (state, action) => {
                state.loading = false;
                // Assuming action.payload contains the new content in some form
                if (action.payload?.data?.content) {
                    state.contents.push(action.payload.data.content);
                }
                state.message = "Content uploaded successfully";
            })

            // Get Content
            .addCase(getCourseContent.fulfilled, (state, action) => {
                state.loading = false;
                // API returns { status, data: { contents: [...] } }
                state.contents = action.payload?.data?.contents || [];
            })

            // Delete
            .addCase(deleteContent.fulfilled, (state, action) => {
                state.loading = false;
                state.contents = state.contents.filter((c) => c.id !== action.payload);
                state.message = "Content deleted successfully";
            })

            // Global Matchers for Course Content Actions
            .addMatcher(
                (action) => action.type.startsWith("courseContent/") && action.type.endsWith("/pending"),
                (state) => {
                    state.loading = true;
                    state.error = null;
                }
            )
            .addMatcher(
                (action) => action.type.startsWith("courseContent/") && action.type.endsWith("/rejected"),
                (state, action) => {
                    state.loading = false;
                    state.error = action.payload;
                }
            );
    },
});

export const { clearContentError, clearContentMessage } = courseContentSlice.actions;
export default courseContentSlice.reducer;
