import axiosInstance from '../axios'; // Adjust path as needed

const profileStudentService = {

/**
 * Get all students (ADMIN / INSTRUCTOR)
 * @returns {Promise<Array>} List of students
 */
getAllStudents: async () => {
  try {
    const response = await axiosInstance.get("/students/getAllStudents");

    // Return students array directly
    return response.data.data.students;
  } catch (error) {
    console.error(
      "Get all students error:",
      error.response?.data || error.message
    );
    throw error;
  }
},

  /**
   * Toggle student active/inactive status
   * @param {number} userId
   * @param {'active' | 'inactive'} status
   * @returns {Promise<Object>} updated user
   */
  toggleStudentStatus: async (userId, status) => {
    try {
      const response = await axiosInstance.patch(
        `/students/togglestatus/${userId}/status`,
        { status }
      );

      return {
        user: response.data.data.user,
        message: response.data.message,
      };
    } catch (error) {
      console.error(
        "Toggle student status error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },


}

export default profileStudentService;