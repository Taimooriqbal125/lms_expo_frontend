import axiosInstance from "./axios";

/**
 * Common Service
 * Handles shared API calls used across the app
 */
const commonService = {
  // ============================================
  // DEPARTMENTS
  // ============================================

  /**
   * Get all departments
   * @param {Object} params - { status }
   * @returns {Promise} - { departments }
   */
  getDepartments: async (params = {}) => {
    const response = await axiosInstance.get("/departments", { params });
    return response.data;
  },

  /**
   * Get department by ID
   * @param {number} departmentId
   * @returns {Promise} - { department }
   */
  getDepartmentById: async (departmentId) => {
    const response = await axiosInstance.get(`/departments/${departmentId}`);
    return response.data;
  },

  // ============================================
  // PROGRAMS
  // ============================================

  /**
   * Get all programs
   * @param {Object} params - { departmentId }
   * @returns {Promise} - { programs }
   */
  getPrograms: async (params = {}) => {
    const response = await axiosInstance.get("/programs", { params });
    return response.data;
  },

  /**
   * Get programs by department
   * @param {number} departmentId
   * @returns {Promise} - { programs }
   */
  getProgramsByDepartment: async (departmentId) => {
    const response = await axiosInstance.get(
      `/departments/${departmentId}/programs`,
    );
    return response.data;
  },

  // ============================================
  // ACADEMIC TERMS
  // ============================================

  /**
   * Get all academic terms
   * @param {Object} params - { isActive }
   * @returns {Promise} - { terms }
   */
  getAcademicTerms: async (params = {}) => {
    const response = await axiosInstance.get("/academic-terms", { params });
    return response.data;
  },

  /**
   * Get current active academic term
   * @returns {Promise} - { term }
   */
  getCurrentTerm: async () => {
    const response = await axiosInstance.get("/academic-terms/current");
    return response.data;
  },

  /**
   * Get academic term by ID
   * @param {number} termId
   * @returns {Promise} - { term }
   */
  getAcademicTermById: async (termId) => {
    const response = await axiosInstance.get(`/academic-terms/${termId}`);
    return response.data;
  },

  // ============================================
  // USER LOOKUP (for admin/instructor use)
  // ============================================

  /**
   * Search users
   * @param {Object} params - { search, role, page, limit }
   * @returns {Promise} - { users, total }
   */
  searchUsers: async (params = {}) => {
    const response = await axiosInstance.get("/users/search", { params });
    return response.data;
  },

  /**
   * Get user by ID
   * @param {number} userId
   * @returns {Promise} - { user }
   */
  getUserById: async (userId) => {
    const response = await axiosInstance.get(`/users/${userId}`);
    return response.data;
  },

  // ============================================
  // SOCIETIES (Extra-curricular)
  // ============================================

  /**
   * Get all societies
   * @param {Object} params - { isActive }
   * @returns {Promise} - { societies }
   */
  getSocieties: async (params = {}) => {
    const response = await axiosInstance.get("/societies", { params });
    return response.data;
  },

  /**
   * Get society by ID
   * @param {number} societyId
   * @returns {Promise} - { society, members, events }
   */
  getSocietyById: async (societyId) => {
    const response = await axiosInstance.get(`/societies/${societyId}`);
    return response.data;
  },

  /**
   * Get society events
   * @param {number} societyId
   * @param {Object} params - { upcoming }
   * @returns {Promise} - { events }
   */
  getSocietyEvents: async (societyId, params = {}) => {
    const response = await axiosInstance.get(`/societies/${societyId}/events`, {
      params,
    });
    return response.data;
  },

  /**
   * Join a society
   * @param {number} societyId
   * @param {Object} data - { positionId }
   * @returns {Promise} - { membership }
   */
  joinSociety: async (societyId, data = {}) => {
    const response = await axiosInstance.post(
      `/societies/${societyId}/join`,
      data,
    );
    return response.data;
  },

  /**
   * Leave a society
   * @param {number} societyId
   * @returns {Promise} - { message }
   */
  leaveSociety: async (societyId) => {
    const response = await axiosInstance.post(`/societies/${societyId}/leave`);
    return response.data;
  },
};

export default commonService;
