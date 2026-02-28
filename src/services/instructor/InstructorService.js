import axiosInstance from "../axios";

/**
 * Instructor Service
 * Handles full CRUD operations for Instructor
 */
const InstructorService = {
  /**
   * Register Instructor
   * @param {Object} instructorData
   * @returns {Promise<Object>} Registered instructor + token
   */
  registerInstructor: async (instructorData) => {
    try {
      const response = await axiosInstance.post(
        "/instructors/register",
        instructorData
      );

      return {
        token: response.data.token,
        instructor: response.data.data.instructor,
        message: response.data.message,
      };
    } catch (error) {
      console.error(
        "Register Instructor error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get All Instructors
   * @returns {Promise<Array>} List of instructors
   */
  getAllInstructors: async () => {
    try {
      const response = await axiosInstance.get("/instructors/getallinstructors");

      return response.data.data.instructors;
    } catch (error) {
      console.error(
        "Get All Instructors error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get Single Instructor by User ID
   * @param {number|string} userId
   * @returns {Promise<Object>} Instructor data
   */
  getInstructorById: async (userId) => {
    try {
      const response = await axiosInstance.get(
        `/instructors/getinstructor/${userId}`
      );

      return response.data.data.instructor;
    } catch (error) {
      console.error(
        "Get Instructor error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Update Instructor
   * @param {number|string} userId
   * @param {Object} updatedData
   * @returns {Promise<Object>} Updated instructor
   */
  updateInstructor: async (userId, updatedData) => {
    try {
      const response = await axiosInstance.patch(
        `/instructors/updateinstructor/${userId}`,
        updatedData
      );

      return response.data.data.instructor;
    } catch (error) {
      console.error(
        "Update Instructor error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Delete Instructor
   * @param {number|string} userId
   * @returns {Promise<boolean>}
   */
  deleteInstructor: async (userId) => {
    try {
      await axiosInstance.delete(`/instructors/deleteinstructor/${userId}`);
      return true;
    } catch (error) {
      console.error(
        "Delete Instructor error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};

export default InstructorService;
