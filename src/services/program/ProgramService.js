import axiosInstance from "../axios";

/**
 * Program Service
 * Handles full CRUD operations for Program
 */
const ProgramService = {
  /**
   * Get All Programs
   * @returns {Promise<Array>}
   */
  getAllPrograms: async () => {
    try {
      const response = await axiosInstance.get("/programs/getAllprograms");

      return response.data.data.programs;
    } catch (error) {
      console.error(
        "Get All Programs error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get Single Program
   * @param {number|string} id
   * @returns {Promise<Object>}
   */
  getProgramById: async (id) => {
    try {
      const response = await axiosInstance.get(`/programs/getprogram/${id}`);

      return response.data.data.program;
    } catch (error) {
      console.error(
        "Get Program error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Create Program
   * @param {Object} programData
   * @returns {Promise<Object>}
   */
  createProgram: async (programData) => {
    try {
      const response = await axiosInstance.post(
        "/programs/createprogram",
        programData
      );

      return response.data.data.program;
    } catch (error) {
      console.error(
        "Create Program error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Update Program
   * @param {number|string} id
   * @param {Object} updatedData
   * @returns {Promise<Object>}
   */
  updateProgram: async (id, updatedData) => {
    try {
      const response = await axiosInstance.patch(
        `/programs/updateprogram/${id}`,
        updatedData
      );

      return response.data.data.program;
    } catch (error) {
      console.error(
        "Update Program error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Delete Program
   * @param {number|string} id
   * @returns {Promise<boolean>}
   */
  deleteProgram: async (id) => {
    try {
      await axiosInstance.delete(`/programs/deleteprogram/${id}`);
      return true;
    } catch (error) {
      console.error(
        "Delete Program error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};

export default ProgramService;
