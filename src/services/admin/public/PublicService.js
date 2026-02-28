import axiosInstance from "../../axios";

/**
 * Public Service
 * Handles API calls that do not require authentication headers.
 * Safe to use on screens like Registration, Login, and Forgot Password.
 */
const PublicService = {
    /**
     * Get all departments for registration
     * Points to a public-accessible endpoint
     */
    getDepartments: async () => {
        try {
            // In a real scenario, this would be /public/departments or similar
            // For now, we point to the most generic endpoint available
            const response = await axiosInstance.get("/departments/getalldepartments");
            return response.data.data?.departments || response.data.data || [];
        } catch (error) {
            console.error("Public departments fetch failed:", error);
            throw error;
        }
    },

    /**
     * Get public programs (if needed for registration)
     */
    getPrograms: async () => {
        try {
            const response = await axiosInstance.get(`/programs/getallprograms`);
            return response.data.data?.programs || response.data.data || [];
        } catch (error) {
            console.error("Public programs fetch failed:", error);
            throw error;
        }
    },

    /**
     * Register a new Instructor (Public)
     * Hits the unauthenticated /registerinstructor endpoint
     */
    registerInstructor: async (data) => {
        const payload = data instanceof FormData ? data : PublicService._toFormData(data);
        const response = await axiosInstance.post("/instructors/registerinstructor", payload, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data;
    },

    /**
     * Register a new Student (Public)
     * Hits the unauthenticated /students/registerstudent endpoint
     */
    registerStudent: async (data) => {
        const payload = data instanceof FormData ? data : PublicService._toFormData(data);
        const response = await axiosInstance.post("/students/registerstudent", payload, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data;
    },

    /**
     * Helper to convert objects to FormData
     * Internal use only
     */
    _toFormData: (data) => {
        const form = new FormData();
        Object.entries(data || {}).forEach(([key, value]) => {
            if (value && typeof value === 'object' && value.uri) {
                // Handle file/image objects
                form.append(key, value);
            } else {
                form.append(key, value);
            }
        });
        return form;
    }
};

export default PublicService;
