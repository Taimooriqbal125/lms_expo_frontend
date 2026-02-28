import axiosInstance from "./axios";

/**
 * Instructor Service (CRUD only)
 * Matches backend routes:
 * - POST   /registerinstructor
 * - GET    /getallinstructors            (ADMIN)
 * - GET    /getinstructor/:userId
 * - PATCH  /updateinstructor/:userId     (ADMIN, INSTRUCTOR)
 * - DELETE /deleteinstructor/:userId     (ADMIN)
 */
const instructorService = {
  /**
   * Register instructor (public)
   * Expects FormData with optional file under "profileImageUrl"
   * Example fields: firstName, lastName, email, password, department, employeeNo, profileImageUrl(File)
   */
  registerInstructor: async (data) => {
  const payload =
    data instanceof FormData
      ? data
      : Object.entries(data || {}).reduce((form, [key, value]) => {
          form.append(key, value);
          return form;
        }, new FormData());

  const response = await axiosInstance.post("/registerinstructor", payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
},

  /**
   * Get all instructors (ADMIN)
   * @param {Object} params - optional query params (e.g., search, page, limit)
   */
  getAllInstructors: async (params = {}) => {
    const response = await axiosInstance.get("/getallinstructors", { params });
    return response.data;
  },

  /**
   * Get a single instructor by userId
   */
  getInstructor: async (userId) => {
    const response = await axiosInstance.get(`/getinstructor/${userId}`);
    return response.data;
  },

  /**
   * Update instructor (ADMIN, INSTRUCTOR)
   * Supports JSON or FormData (set asFormData=true or pass FormData directly)
   */
  updateInstructor: async (userId, data, { asFormData = false } = {}) => {
    let payload = data;
    let config;

    if (asFormData || data instanceof FormData) {
      if (!(data instanceof FormData)) {
        const form = new FormData();
        Object.entries(data || {}).forEach(([k, v]) => form.append(k, v));
        payload = form;
      }
      config = { headers: { "Content-Type": "multipart/form-data" } };
    }

    const response = await axiosInstance.patch(
      `/updateinstructor/${userId}`,
      payload,
      config,
    );
    return response.data;
  },

  /**
   * Delete instructor (ADMIN)
   */
  deleteInstructor: async (userId) => {
    const response = await axiosInstance.delete(`/deleteinstructor/${userId}`);
    return response.data;
  },
};

export default instructorService;