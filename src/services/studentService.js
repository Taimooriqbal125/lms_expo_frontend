import axiosInstance from "./axios";

/**
 * Student Service
 * Handles all student-specific API calls
 */
const studentService = {
  // ============================================
  // DASHBOARD & OVERVIEW
  // ============================================

  /**
   * Get student dashboard data
   * @returns {Promise} - { enrolledCourses, completedCourses, inProgressCourses, recentActivity }
   */
  getDashboard: async () => {
    const response = await axiosInstance.get("/student/dashboard");
    return response.data;
  },

  /**
   * Get student profile with details
   * @returns {Promise} - { user, agNo, department, program, enrollmentsCount }
   */
  getProfile: async () => {
    const response = await axiosInstance.get("/student/profile");
    return response.data;
  },

  /**
   * Update student profile
   * @param {Object} data - { firstName, lastName, profileImageUrl }
   * @returns {Promise} - { user }
   */
  updateProfile: async (data) => {
    const response = await axiosInstance.put("/student/profile", data);
    return response.data;
  },

  // ============================================
  // COURSE BROWSING & ENROLLMENT
  // ============================================

  /**
   * Get available courses for enrollment
   * @param {Object} params - { departmentId, search, page, limit }
   * @returns {Promise} - { courses, total }
   */
  getAvailableCourses: async (params = {}) => {
    const response = await axiosInstance.get("/student/courses/available", {
      params,
    });
    return response.data;
  },

  /**
   * Get student's enrolled courses
   * @param {Object} params - { status, page, limit }
   * @returns {Promise} - { enrollments, total }
   */
  getMyEnrollments: async (params = {}) => {
    const response = await axiosInstance.get("/student/enrollments", {
      params,
    });
    return response.data;
  },

  /**
   * Get specific enrollment details
   * @param {number} enrollmentId
   * @returns {Promise} - { enrollment, course, progress }
   */
  getEnrollmentDetails: async (enrollmentId) => {
    const response = await axiosInstance.get(
      `/student/enrollments/${enrollmentId}`,
    );
    return response.data;
  },

  /**
   * Enroll in a course
   * @param {number} courseId
   * @param {Object} data - { academicTermId }
   * @returns {Promise} - { enrollment }
   */
  enrollInCourse: async (courseId, data = {}) => {
    const response = await axiosInstance.post(
      `/student/courses/${courseId}/enroll`,
      data,
    );
    return response.data;
  },

  /**
   * Drop/Withdraw from a course
   * @param {number} enrollmentId
   * @returns {Promise} - { enrollment }
   */
  dropCourse: async (enrollmentId) => {
    const response = await axiosInstance.post(
      `/student/enrollments/${enrollmentId}/drop`,
    );
    return response.data;
  },

  // ============================================
  // COURSE CONTENT ACCESS
  // ============================================

  /**
   * Get course content (for enrolled students)
   * @param {number} courseId
   * @returns {Promise} - { course, contents }
   */
  getCourseContent: async (courseId) => {
    const response = await axiosInstance.get(
      `/student/courses/${courseId}/content`,
    );
    return response.data;
  },

  /**
   * Get specific content item
   * @param {number} contentId
   * @returns {Promise} - { content }
   */
  getContentItem: async (contentId) => {
    const response = await axiosInstance.get(`/student/content/${contentId}`);
    return response.data;
  },

  /**
   * Mark content as viewed/completed
   * @param {number} contentId
   * @returns {Promise} - { progress }
   */
  markContentViewed: async (contentId) => {
    const response = await axiosInstance.post(
      `/student/content/${contentId}/viewed`,
    );
    return response.data;
  },

  // ============================================
  // PROGRESS TRACKING
  // ============================================

  /**
   * Get overall progress across all courses
   * @returns {Promise} - { overallProgress, courseProgress[] }
   */
  getProgress: async () => {
    const response = await axiosInstance.get("/student/progress");
    return response.data;
  },

  /**
   * Get progress for specific course
   * @param {number} courseId
   * @returns {Promise} - { progress, completedContent, totalContent }
   */
  getCourseProgress: async (courseId) => {
    const response = await axiosInstance.get(
      `/student/courses/${courseId}/progress`,
    );
    return response.data;
  },

  // ============================================
  // ACADEMIC INFO
  // ============================================

  /**
   * Get current academic term info
   * @returns {Promise} - { term }
   */
  getCurrentTerm: async () => {
    const response = await axiosInstance.get("/student/academic-term/current");
    return response.data;
  },

  /**
   * Get student's department info
   * @returns {Promise} - { department, program }
   */
  getDepartmentInfo: async () => {
    const response = await axiosInstance.get("/student/department");
    return response.data;
  },
};

export default studentService;
