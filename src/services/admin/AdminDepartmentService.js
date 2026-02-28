import axiosInstance from "../axios";

/**
 * Department Service
 * Admin-only department actions
 */
const AdminDepartmentService = {
  /**
   * Create a new department
   * @param {Object} departmentData - Department payload (name, code, etc.)
   * @returns {Promise<Object>} Created department
   */
  createDepartment: async (departmentData) => {
    try {
      const response = await axiosInstance.post(
        "/departments/createdepartment",
        departmentData
      );

      return response.data.data.department;
    } catch (error) {
      console.error(
        "Create department error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

   /**
   * Update Department (Admin)
   * @param {number|string} departmentId
   * @param {Object} departmentData
   * @returns {Promise<Object>} Updated department
   */
  updateDepartment: async (departmentId, departmentData) => {
    try {
      const response = await axiosInstance.patch(
        `/departments/updatedepartment/${departmentId}`,
        departmentData
      );

      return response.data.data.department;
    } catch (error) {
      console.error(
        "Update department error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
  /**
   * Assign HOD to a department
   * @param {number|string} departmentId - Department ID
   * @param {number|string} instructorUserId - Instructor's user ID
   * @returns {Promise<Object>} Updated department with HOD info
   */
  assignHOD: async (departmentId, instructorUserId) => {
    try {
      const response = await axiosInstance.patch(
        `/departments/assignhod/${departmentId}`,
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
   /**
   * Get all departments (Admin)
   * @returns {Promise<Array>} List of departments
   */
  getAllDepartments: async () => {
    try {
      const response = await axiosInstance.get("/departments/getalldepartments");
      return response.data.data.departments;
    } catch (error) {
      console.error(
        "Get all departments error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

};

export default AdminDepartmentService;
