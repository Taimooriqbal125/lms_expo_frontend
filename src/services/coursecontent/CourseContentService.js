import axiosInstance from "../axios";

const CourseContentService = {

    /* =========================================
       Upload Course Content (Admin/Instructor)
    ========================================== */
    uploadContent: async (data) => {
        try {
            const response = await axiosInstance.post(
                "/contents/uploadcontent",
                data
            );

            return response.data;
        } catch (error) {   
            console.error(
                "Upload content error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },

    /* =========================================
       Get Course Content (Enrolled/Admin/Instructor)
    ========================================== */
    getCourseContent: async (courseId) => {
        try {
            const response = await axiosInstance.get(
                `/contents/getcontent/${courseId}`
            );

            return response.data;
        } catch (error) {
            console.error(
                "Get course content error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },

    /* =========================================
       Delete Content
    ========================================== */
    deleteContent: async (contentId) => {
        try {
            const response = await axiosInstance.delete(
                `/contents/deletecontent/${contentId}`
            );

            return response.data;
        } catch (error) {
            console.error(
                "Delete content error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },
};

export default CourseContentService;
