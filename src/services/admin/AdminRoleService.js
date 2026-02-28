import axiosInstance from "../axios";

/**
 * Role Service
 * Admin role management
 */
const AdminRoleService = {
    /**
     * Create a new role
     * @param {Object} roleData
     * @returns {Promise<Object>} created role
     */
    createRole: async (roleData) => {
        try {
            const response = await axiosInstance.post(
                "/roles/createrole",
                roleData
            );

            return response.data.data.role;
        } catch (error) {
            console.error(
                "Create role error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },
    /**
     * Get all roles
     * @returns {Promise<Array>} list of roles
     */
    getAllRoles: async () => {
        try {
            const response = await axiosInstance.get(
                "/roles/getallroles"
            );

            return response.data.data.roles;
        } catch (error) {
            console.error(
                "Get all roles error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },

    /**
   * Role Service
   * Admin role management
  
    /**
     * Update a role by ID
     * @param {number|string} roleId - Role ID
     * @param {Object} roleData - Fields to update (e.g. { roleName })
     * @returns {Promise<Object>} Updated role
     */
    updateRole: async (roleId, roleData) => {
        try {
            const response = await axiosInstance.patch(
                `/updaterole/${roleId}`,
                roleData
            );

            return response.data.data.role;
        } catch (error) {
            console.error(
                "Update role error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },


};

export default AdminRoleService;
