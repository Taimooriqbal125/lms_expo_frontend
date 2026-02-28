// services/getProfile.js

import axiosInstance from '../axios'; // Adjust path as needed

const profileAdminService = {

/**
 * Fetch current user profile (Authenticated)
 * Requires valid JWT in Authorization header
 * @returns {Promise<Object>} User profile data
 */
getProfile: async () => {
  try {
    // Option 1: Check token first (if tokenManager exists)
    const token = await tokenManager?.getToken?.();
    if (!token) {
      throw new Error('No authentication token found');
    }
    
    // Option 2: Let axiosInstance handle auth (if it already includes token)
    const response = await axiosInstance.get('/users/getUser');
    return response.data.data.user;
  } catch (error) {
    console.error('Profile fetch error:', error.response?.data || error.message);
    
    // Provide more specific error messages
    if (error.message === 'No authentication token found') {
      throw new Error('Please login to access your profile');
    }
    
    // Re-throw for caller to handle
    throw error;
  }
},

  /**
   * Update current user profile (Authenticated)
   * Accepts partial user data (e.g., { firstName, lastName, email })
   * @param {Object} userData - Partial user fields to update
   * @returns {Promise<Object>} Updated user profile
   */
  updateProfile: async (userData) => {
    try {
      const response = await axiosInstance.put('/users/updateUser', userData);
      
      // Return updated user object
      return response.data.data.user;
    } catch (error) {
      console.error('Profile update error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
 * Get all users (ADMIN)
 * @returns {Promise<Array>} List of users
 */
getAllUsers: async () => {
  try {
    const response = await axiosInstance.get("/getAllUsers");

    // Return only users array
    return response.data.data.users;
  } catch (error) {
    console.error(
      "Get all users error:",
      error.response?.data || error.message
    );
    throw error;
  }
},


};

export default profileAdminService;