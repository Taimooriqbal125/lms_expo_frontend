import axiosInstance from "./axios";

/**
 * Course Service
 * Handles all course-related API calls
 */
const courseService = {
  // ============================================
  // COURSE CRUD OPERATIONS
  // ============================================

  /**
   * Get all courses (with optional filters)
   * @param {Object} params - { departmentId, academicTermId, isActive, search, page, limit }
   * @returns {Promise} - { courses, total, page, totalPages }
   */
  getCourses: async (params = {}) => {
    const response = await axiosInstance.get("/courses", { params });
    return response.data;
  },

  /**
   * Get course by ID
   * @param {number} courseId
   * @returns {Promise} - { course }
   */
  getCourseById: async (courseId) => {
    const response = await axiosInstance.get(`/courses/${courseId}`);
    return response.data;
  },

  /**
   * Create new course
   * @param {Object} courseData - { code, title, description, creditHours, departmentId, academicTermId }
   * @returns {Promise} - { course }
   */
  createCourse: async (courseData) => {
    const response = await axiosInstance.post("/courses", courseData);
    return response.data;
  },

  /**
   * Update course
   * @param {number} courseId
   * @param {Object} courseData - { title, description, creditHours, isActive, academicTermId }
   * @returns {Promise} - { course }
   */
  updateCourse: async (courseId, courseData) => {
    const response = await axiosInstance.put(
      `/courses/${courseId}`,
      courseData,
    );
    return response.data;
  },

  /**
   * Delete course
   * @param {number} courseId
   * @returns {Promise} - { message }
   */
  deleteCourse: async (courseId) => {
    const response = await axiosInstance.delete(`/courses/${courseId}`);
    return response.data;
  },

  /**
   * Toggle course active status
   * @param {number} courseId
   * @returns {Promise} - { course }
   */
  toggleCourseStatus: async (courseId) => {
    const response = await axiosInstance.patch(
      `/courses/${courseId}/toggle-status`,
    );
    return response.data;
  },

  // ============================================
  // COURSE CONTENT OPERATIONS
  // ============================================

  /**
   * Get course content
   * @param {number} courseId
   * @returns {Promise} - { contents }
   */
  getCourseContent: async (courseId) => {
    const response = await axiosInstance.get(`/courses/${courseId}/content`);
    return response.data;
  },

  /**
   * Add content to course
   * @param {number} courseId
   * @param {Object} contentData - { title, description, youtubeUrl }
   * @returns {Promise} - { content }
   */
  addCourseContent: async (courseId, contentData) => {
    const response = await axiosInstance.post(
      `/courses/${courseId}/content`,
      contentData,
    );
    return response.data;
  },

  /**
   * Update course content
   * @param {number} courseId
   * @param {number} contentId
   * @param {Object} contentData - { title, description, youtubeUrl }
   * @returns {Promise} - { content }
   */
  updateCourseContent: async (courseId, contentId, contentData) => {
    const response = await axiosInstance.put(
      `/courses/${courseId}/content/${contentId}`,
      contentData,
    );
    return response.data;
  },

  /**
   * Delete course content
   * @param {number} courseId
   * @param {number} contentId
   * @returns {Promise} - { message }
   */
  deleteCourseContent: async (courseId, contentId) => {
    const response = await axiosInstance.delete(
      `/courses/${courseId}/content/${contentId}`,
    );
    return response.data;
  },

  // ============================================
  // ENROLLMENT OPERATIONS
  // ============================================

  /**
   * Get course enrollments
   * @param {number} courseId
   * @param {Object} params - { status, page, limit }
   * @returns {Promise} - { enrollments, total }
   */
  getCourseEnrollments: async (courseId, params = {}) => {
    const response = await axiosInstance.get(
      `/courses/${courseId}/enrollments`,
      {
        params,
      },
    );
    return response.data;
  },

  /**
   * Enroll student in course
   * @param {number} courseId
   * @param {Object} data - { studentUserId, academicTermId }
   * @returns {Promise} - { enrollment }
   */
  enrollStudent: async (courseId, data) => {
    const response = await axiosInstance.post(
      `/courses/${courseId}/enrollments`,
      data,
    );
    return response.data;
  },

  /**
   * Update enrollment status
   * @param {number} courseId
   * @param {number} enrollmentId
   * @param {Object} data - { status } (enrolled, completed, dropped, failed)
   * @returns {Promise} - { enrollment }
   */
  updateEnrollmentStatus: async (courseId, enrollmentId, data) => {
    const response = await axiosInstance.patch(
      `/courses/${courseId}/enrollments/${enrollmentId}`,
      data,
    );
    return response.data;
  },

  /**
   * Remove student from course
   * @param {number} courseId
   * @param {number} enrollmentId
   * @returns {Promise} - { message }
   */
  removeEnrollment: async (courseId, enrollmentId) => {
    const response = await axiosInstance.delete(
      `/courses/${courseId}/enrollments/${enrollmentId}`,
    );
    return response.data;
  },

  // ============================================
  // INSTRUCTOR ASSIGNMENT
  // ============================================

  /**
   * Get course instructors
   * @param {number} courseId
   * @returns {Promise} - { instructors }
   */
  getCourseInstructors: async (courseId) => {
    const response = await axiosInstance.get(
      `/courses/${courseId}/instructors`,
    );
    return response.data;
  },

  /**
   * Assign instructor to course
   * @param {number} courseId
   * @param {Object} data - { instructorUserId }
   * @returns {Promise} - { courseInstructor }
   */
  assignInstructor: async (courseId, data) => {
    const response = await axiosInstance.post(
      `/courses/${courseId}/instructors`,
      data,
    );
    return response.data;
  },

  /**
   * Remove instructor from course
   * @param {number} courseId
   * @param {number} instructorUserId
   * @returns {Promise} - { message }
   */
  removeInstructor: async (courseId, instructorUserId) => {
    const response = await axiosInstance.delete(
      `/courses/${courseId}/instructors/${instructorUserId}`,
    );
    return response.data;
  },
};

export default courseService;
