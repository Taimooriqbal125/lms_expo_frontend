import axiosInstance from "../axios";

/**
 * Academic Term Service
 * Mirrors backend AcademicTerm controller
 */
const academicTermService = {
  /**
   * Get all academic terms
   * GET /terms
   */
  getAllTerms: async () => {
    try {
      const response = await axiosInstance.get("/terms/getallterms");
      return response.data.data.terms;
    } catch (error) {
      console.error(
        "Get all terms error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get single academic term by ID
   * GET /terms/:id
   */
  getTerm: async (id) => {
    try {
      const response = await axiosInstance.get(`/terms/getterm/${id}`);
      return response.data.data.term;
    } catch (error) {
      console.error(
        "Get term error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Create new academic term
   * POST /terms
   * @param {Object} termData
   */
  createTerm: async (termData) => {
    try {
      const response = await axiosInstance.post("/terms/createterm", termData);
      return response.data.data.term;
    } catch (error) {
      console.error(
        "Create term error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Update academic term
   * PATCH /terms/:id
   * @param {number} id
   * @param {Object} termData
   */
  updateTerm: async (id, termData) => {
    try {
      const response = await axiosInstance.patch(
        `/terms/updateterm/${id}`,
        termData
      );
      return response.data.data.term;
    } catch (error) {
      console.error(
        "Update term error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Delete academic term
   * DELETE /terms/:id
   */
  deleteTerm: async (id) => {
    try {
      await axiosInstance.delete(`/terms/deleteterm/${id}`);
      return true; // 204 No Content
    } catch (error) {
      console.error(
        "Delete term error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};

export default academicTermService;
