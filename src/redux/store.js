import { configureStore } from "@reduxjs/toolkit";
import departmentReducer from "./admin/departmentSlice";
import globalStatsReducer from "./admin/globalStatsSlice";
import instructorReducer from "./admin/instructorSlice";
import programReducer from "./admin/programSlice";
import studentReducer from "./admin/studentSlice";
import termReducer from "./admin/termSlice";
import authReducer from "./auth/authSlice";
import courseContentReducer from "./common/coursecontentSlice";
import coursesReducer from "./common/coursesSlice";
import enrollmentReducer from "./common/enrollmentSlice";
import societyReducer from "./common/societySlice";
import uiReducer from "./common/uiSlice";
import publicDepartmentReducer from "./public/departmentSlice";
import publicInstructorReducer from "./public/instructorSlice";
import publicProgramReducer from "./public/programSlice";
import publicStudentReducer from "./public/studentSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    department: departmentReducer,
    instructor: instructorReducer,
    term: termReducer,
    program: programReducer,
    society: societyReducer,
    student: studentReducer,
    globalStats: globalStatsReducer,
    courses: coursesReducer,
    enrollment: enrollmentReducer,
    ui: uiReducer,
    courseContent: courseContentReducer,
    publicDepartment: publicDepartmentReducer,
    publicProgram: publicProgramReducer,
    publicInstructor: publicInstructorReducer,
    publicStudent: publicStudentReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

// For TypeScript users (optional):
// export type RootState = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;
