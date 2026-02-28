import axiosInstance from "../axios";

/**
 * Department Service
 * Admin-only department actions
 */
const profileInstructorService = {
  /**
   * Assign HOD to a department
   * @param {number|string} departmentId - Department ID
   * @param {number|string} instructorUserId - Instructor's user ID
   * @returns {Promise<Object>} Updated department with HOD info
   */
  assignHOD: async (departmentId, instructorUserId) => {
    try {
      const response = await axiosInstance.patch(
        `/assignhod/${departmentId}`,
        { instructorUserId }
      );

      return response.data.data.department;
    } catch (error) {
      console.error(
        "Assign HOD error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};

export default profileInstructorService;
