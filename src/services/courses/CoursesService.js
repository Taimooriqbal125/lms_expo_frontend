import axiosInstance from "../axios";

/**
 * Course Service
 * Handles full CRUD + Instructor Assignment
 */
const courseService = {
  /**
   * Get All Courses
   * @returns {Promise<Array>}
   */
  getAllCourses: async () => {
    try {
      const response = await axiosInstance.get("/courses/getallcourses");

      return response.data.data.courses;
    } catch (error) {
      console.error(
        "Get All Courses error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Get Single Course
   * @param {number|string} id
   * @returns {Promise<Object>}
   */
  getCourseById: async (id) => {
    try {
      const response = await axiosInstance.get(`/courses/getcourse/${id}`);

      return response.data.data.course;
    } catch (error) {
      console.error(
        "Get Course error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
// get department courses
  getDepartmentCourses: async () => {
    try {
        const response = await axiosInstance.get(
            '/courses/mydepartmentcourses'
        );

        return response.data;
    } catch (error) {
        console.error(
            'Get department courses error:',
            error.response?.data || error.message
        );
        throw error;
    }
},


  /**
   * Create Course
   * @param {Object} courseData
   * @returns {Promise<Object>}
   */
  createCourse: async (courseData) => {
    try {
      const response = await axiosInstance.post(
        "/courses/createcourse",
        courseData  
      );

      return response.data.data.course;
    } catch (error) {
      console.error(
        "Create Course error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Update Course
   * @param {number|string} id
   * @param {Object} updatedData
   * @returns {Promise<Object>}
   */
  updateCourse: async (id, updatedData) => {
    try {
      const response = await axiosInstance.patch(
        `/courses/updatecourse/${id}`,
        updatedData
      );

      return response.data.data.course;
    } catch (error) {
      console.error(
        "Update Course error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Delete Course
   * @param {number|string} id
   * @returns {Promise<boolean>}
   */
  deleteCourse: async (id) => {
    try {
      await axiosInstance.delete(`/courses/deletecourse/${id}`);
      return true;
    } catch (error) {
      console.error(
        "Delete Course error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Assign Instructor to Course
   * @param {number|string} courseId
   * @param {number|string} instructorUserId
   * @returns {Promise<Object>}
   */
  assignInstructor: async (courseId, instructorUserId) => {
    try {
      const response = await axiosInstance.post(
        "/courses/assigninstructor",
        { courseId, instructorUserId }
      );

      return response.data.data.assignment;
    } catch (error) {
      console.error(
        "Assign Instructor error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Remove Instructor from Course
   * @param {number|string} courseId
   * @param {number|string} instructorUserId
   * @returns {Promise<boolean>}
   */
  removeInstructor: async (courseId, instructorUserId) => {
    try {
      await axiosInstance.delete("/courses/removeinstructor", {
        data: { courseId, instructorUserId },
      });

      return true;
    } catch (error) {
      console.error(
        "Remove Instructor error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
    /**
   * Get Courses assigned to the Logged-in Instructor
   * @returns {Promise<Array>} List of course objects
   */
  getInstructorCourses: async () => {
    try {
      const response = await axiosInstance.get("/courses/mytaughtcourses");
      return response.data.data.courses;
    } catch (error) {
      console.error(
        "Get Instructor Courses error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};

export default courseService;
