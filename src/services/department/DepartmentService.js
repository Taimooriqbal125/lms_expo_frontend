import axiosInstance from "../axios";

/**
 * Department Service
 * Handles CRUD + Assign HOD
 */
const DepartmentService = {
  /**
   * Get All Departments
   * @returns {Promise<Array>}
   */
  getAllDepartments: async () => {
    try {
      const response = await axiosInstance.get("/departments/getdepartments");

      return response.data.data.departments;
    } catch (error) {
      console.error(
        "Get All Departments error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get Single Department
   * @param {number|string} id
   * @returns {Promise<Object>}
   */
  getDepartmentById: async (id) => {
    try {
      const response = await axiosInstance.get(`/departments/getdepartment/${id}`);

      return response.data.data.department;
    } catch (error) {
      console.error(
        "Get Department error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Create Department
   * @param {Object} departmentData
   * @returns {Promise<Object>}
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
        "Create Department error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Update Department
   * @param {number|string} id
   * @param {Object} updatedData
   * @returns {Promise<Object>}
   */
  updateDepartment: async (id, updatedData) => {
    try {
      const response = await axiosInstance.patch(
        `/departments/updatedepartment/${id}`,
        updatedData
      );

      return response.data.data.department;
    } catch (error) {
      console.error(
        "Update Department error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Delete Department
   * @param {number|string} id
   * @returns {Promise<boolean>}
   */
  deleteDepartment: async (id) => {
    try {
      await axiosInstance.delete(`/departments/deletedepartment/${id}`);
      return true;
    } catch (error) {
      console.error(
        "Delete Department error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Assign HOD to Department
   * @param {number|string} departmentId
   * @param {number|string} instructorUserId
   * @returns {Promise<Object>}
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
};

export default DepartmentService;
