import axiosInstance from "../axios";

const EnrollmentService = {
    /**
     * Enroll a Student in a Course
     */
    enrollStudent: async (courseId, studentUserId, academicTermId) => {
        try {
            const requestBody = { courseId };
            if (studentUserId) requestBody.studentUserId = studentUserId;
            if (academicTermId) requestBody.academicTermId = academicTermId;

            const response = await axiosInstance.post("/enrollments/enrollstudent", requestBody);
            return response.data.data.enrollment;
        } catch (error) {
            console.error("Enroll Student error:", error.response?.data || error.message);
            throw error;
        }
    },

    getAllEnrollments: async () => {
        try {
            const response = await axiosInstance.get("/enrollments/getallenrollments");
            return response.data.data.enrollments;
        } catch (error) {
            console.error("Get all enrollments error:", error.response?.data || error.message);
            throw error;
        }
    },

    getMyEnrollments: async () => {
        try {
            const response = await axiosInstance.get("/enrollments/getmyenrollments");
            return response.data.data.enrollments;
        } catch (error) {
            console.error("Get my enrollments error:", error.response?.data || error.message);
            throw error;
        }
    },

    updateEnrollmentStatus: async (enrollmentId, status) => {
        try {
            const response = await axiosInstance.patch(
                `/enrollments/updateenrollment/${enrollmentId}`,
                { status }
            );
            return response.data.data.enrollment;
        } catch (error) {
            console.error("Update enrollment status error:", error.response?.data || error.message);
            throw error;
        }
    },

    dropEnrollment: async (enrollmentId) => {
        try {
            const response = await axiosInstance.delete(
                `/enrollments/dropenrollment/${enrollmentId}`
            );
            return response.data;
        } catch (error) {
            console.error("Drop enrollment error:", error.response?.data || error.message);
            throw error;
        }
    },
};

export default EnrollmentService;
