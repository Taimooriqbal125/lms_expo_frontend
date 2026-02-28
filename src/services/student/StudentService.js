import axiosInstance from "../axios";

const StudentService = {

    registerStudent: async (studentData) => {
        try {
            const response = await axiosInstance.post(
                "/students/registerstudent",
                studentData
            );

            return response.data;
        } catch (error) {
            console.error(
                "Register student error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },
    getAllStudents: async () => {
        try {
            const response = await axiosInstance.get("/students/getallstudents");

            return response.data.data.students;
        } catch (error) {
            console.error(
                "Get all students error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },
    getStudent: async (userId) => {
        try {
            const response = await axiosInstance.get(
                `/students/getstudent/${userId}`
            );

            return response.data;
        } catch (error) {
            console.error(
                "Get student error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },
    updateStudent: async (userId, studentData) => {
        try {
            const response = await axiosInstance.put(
                `/students/updatestudent/${userId}`,
                studentData
            );

            return response.data;
        } catch (error) {
            console.error(
                "Update student error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },
    deleteStudent: async (userId) => {
        try {
            const response = await axiosInstance.delete(
                `/students/deletestudent/${userId}`
            );

            return response.data;
        } catch (error) {
            console.error(
                "Delete student error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },
    toggleStudentStatus: async (userId, status) => {
        try {
            const response = await axiosInstance.patch(
                `/students/togglestatus/${userId}`,
                { status }
            );

            return response.data;
        } catch (error) {
            console.error(
                "Toggle student status error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },

};

export default StudentService;
