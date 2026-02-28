import axiosInstance from "../axios";

/**
 * Society Service
 * Mirrors Society Controller (Backend)
 */
const SocietyService = {
    // ============================
    // Societies
    // ============================

    /**
     * Get all societies
     * GET /societies
     */
  /**
   * Get All Societies with optional filtering
   * @param {Object} params - Filter parameters
   * @param {string|number} [params.inchargeUserId] - Filter by incharge user ID or 'me' for current user
   * @param {boolean} [params.isActive] - Filter by active status (defaults to true on backend)
   * @returns {Promise<Array>} List of society objects
   */
  getAllSocieties: async (params = {}) => {
    try {
      const { inchargeUserId, isActive } = params;
      
      // Build query parameters object
      const queryParams = {};
      
      // Add isActive filter if provided (backend defaults to true if omitted)
      if (isActive !== undefined) {
        queryParams.isActive = String(isActive); // API expects string 'true'/'false'
      }
      
      // Add inchargeUserId filter if provided (supports 'me' shortcut)
      if (inchargeUserId) {
        queryParams.inchargeUserId = inchargeUserId;
      }

      // Make GET request with query params
      // Axios automatically serializes queryParams into URL query string
      const response = await axiosInstance.get("/societies/getallsocieties", {
        params: queryParams,
      });
      // Controller returns: { status, results,  { societies: [...] } }
      // Return just the societies array for easier UI consumption
      return response.data.data.societies;
    } catch (error) {
      console.error(
        "Get All Societies error:",
        error.response?.data || error.message
      );
      
      // Re-throw so UI can handle specific errors like 401 Unauthorized
      throw error;
    }
  },
    /**
     * Delete society by ID
     * DELETE /societies/deletesociety/:id
     */
    deleteSociety: async (societyId) => {
        try {
            const response = await axiosInstance.delete(
                `/societies/deletesociety/${societyId}`,
            );

            return response.data;
        } catch (error) {
            console.error("Delete society error:", error.response?.data || error.message);
            throw error;
        }
    },
    /**
     * Get single society by ID
     * GET /societies/:id
     */
    getSociety: async (id) => {
        try {
            const res = await axiosInstance.get(`/societies/getsociety/${id}`);
            return res.data.data.society;
        } catch (error) {
            console.error("Get society error:", error.response?.data || error.message);
            throw error;
        }
    },

    /**
     * Create society (Admin)
     * Supports logo upload (FormData)
     */
    createSociety: async (data) => {
        try {
            const isFormData = data instanceof FormData;
            const res = await axiosInstance.post("/societies/createsociety", data, {
                headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
            });

            return res.data.data.society;
        } catch (error) {
            console.error("Create society error:", error.response?.data || error.message);
            throw error;
        }
    },

    /**
     * Update society
     * PATCH /societies/:id
     */
    updateSociety: async (id, data) => {
        try {
            const isFormData = data instanceof FormData;
            const res = await axiosInstance.patch(`/societies/updatesociety/${id}`, data, {
                headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
            });

            return res.data.data.society;
        } catch (error) {
            console.error("Update society error:", error.response?.data || error.message);
            throw error;
        }
    },

    // ============================
    // Members
    // ============================

    /**
     * Assign cabinet member (Admin / Instructor)
     * POST /societies/assign-cabinet
     */
    assignCabinetMember: async (data) => {
        try {
            const res = await axiosInstance.post("/societies/assigncabinet", data);
            return res.data.data.member;
        } catch (error) {
            console.error("Assign cabinet member error:", error.response?.data || error.message);
            throw error;
        }
    },

    /**
     * Join society (Student)
     * POST /societies/join
     */
    joinSociety: async (societyId) => {
        try {
            const res = await axiosInstance.post("/societies/joinsociety", { societyId });
            return res.data.data.member;
        } catch (error) {
            console.error("Join society error:", error.response?.data || error.message);
            throw error;
        }
    },

    /**
     * Get society members
     * GET /societies/:societyId/members
     */
    getSocietyMembers: async (societyId) => {
        try {
            const res = await axiosInstance.get(`/societies/getmembers/${societyId}`);
            return res.data.data.members;
        } catch (error) {
            console.error("Get society members error:", error.response?.data || error.message);
            throw error;
        }
    },

    // get my joined societies
    getMyJoinedSocieties: async () => {
        try {
            const response = await axiosInstance.get(
                '/societies/myjoined'
            );

            return response.data;
        } catch (error) {
            console.error(
                'Get my joined societies error:',
                error.response?.data || error.message
            );
            throw error;
        }
    },
    // leave society
    leaveSociety: async (societyId) => {
        try {
            const response = await axiosInstance.post(
                '/societies/leavesociety',
                { societyId }
            );

            return response.data;
        } catch (error) {
            console.error(
                'Leave society error:',
                error.response?.data || error.message
            );
            throw error;
        }
    },


    /**
     * Create position (Admin)
     * POST /societies/createposition
     */
    createPosition: async (positionData) => {
        try {
            const response = await axiosInstance.post(
                "/societies/createposition",
                positionData
            );

            return response.data;
        } catch (error) {
            console.error(
                "Create position error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },

    /**
     * Delete position (Admin)
     * DELETE /societies/deleteposition/:positionId
     */
    deletePosition: async (positionId) => {
        try {
            const response = await axiosInstance.delete(
                `/societies/deleteposition/${positionId}`
            );

            return response.data;
        } catch (error) {
            console.error(
                "Delete position error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },
    // ============================
    // Events
    // ============================

    /**
     * Create society event
     * POST /societies/events
     */
    createEvent: async (eventData) => {
        try {
            const isFormData = eventData instanceof FormData;
            const res = await axiosInstance.post("/societies/createevent", eventData, {
                headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
                // axios usually handle boundary when we pass FormData, but if it fails,
                // we might need to remove Content-Type entirely.
            });
            return res.data.data.event;
        } catch (error) {
            console.error("Create event error:", error.response?.data || error.message);
            throw error;
        }
    },

    /**
     * Get all events
     * GET /societies/events
     */
    getAllEvents: async () => {
        try {
            const res = await axiosInstance.get("/societies/getallevents");
            return res.data.data.events;
        } catch (error) {
            console.error("Get events error:", error.response?.data || error.message);
            throw error;
        }
    },
    /**
      * Update event
      * PATCH /societies/updateevent/:id
      */
    updateEvent: async (eventId, eventData) => {
        try {
            const isFormData = eventData instanceof FormData;
            const response = await axiosInstance.patch(
                `/societies/updateevent/${eventId}`,
                eventData,
                {
                    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
                }
            );

            return response.data.data.event;
        } catch (error) {
            console.error(
                "Update event error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },

    /**
     * Delete event
     * DELETE /societies/deleteevent/:id
     */
    deleteEvent: async (eventId) => {
        try {
            const response = await axiosInstance.delete(
                `/societies/deleteevent/${eventId}`
            );

            return response.data; // will be null for 204
        } catch (error) {
            console.error(
                "Delete event error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },



    // ============================
    // Positions
    // ============================

    /**
     * Get all society positions
     * GET /societies/positions
     */
    getAllPositions: async () => {
        try {
            const res = await axiosInstance.get("/societies/getallpositions");
            return res.data.data.positions;
        } catch (error) {
            console.error("Get positions error:", error.response?.data || error.message);
            throw error;
        }
    },
    /**
 * Get Societies managed by the Logged-in User (Incharge)
 * @returns {Promise<Array>} List of society objects
 */
    getMyOwnSocieties: async () => {
        try {
            // The controller uses req.user.id, so this request must be authenticated
            // via the axiosInstance interceptors (Bearer Token)
            const response = await axiosInstance.get("/societies/getinstructorownedsocieties");
            // Your controller returns: { status, results, data: { societies: [...] } }
            // We return just the societies array for easier use in the UI
            return response.data.data.societies;
        } catch (error) {
            console.error(
                "Get My Own Societies error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },
    /**
   * Get Events by Society ID
   * @param {number|string} societyId
   * @returns {Promise<Array>} List of event objects
   */
    getEventsBySociety: async (societyId) => {
        try {
            // The controller uses req.params.societyId, so we pass it in the URL
            const response = await axiosInstance.get(`/societies/getsocietyevents/${societyId}`);

            // Your controller returns: { status, results, data: { events: [...] } }
            // We return just the events array for easier use in the UI
            return response.data.data.events;
        } catch (error) {
            console.error(
                "Get Events By Society error:",
                error.response?.data || error.message
            );
            throw error;
        }
    },
      /**
   * Remove a Member from a Society
   * @param {number|string} societyId
   * @param {number|string} userId
   * @returns {Promise<boolean>} True if removal was successful
   */
  removeMember: async (societyId, userId) => {
    try {
      // The controller expects societyId and userId in req.body
      await axiosInstance.delete("/societies/removemember", {
        data: { societyId, userId },
      });

      return true;
    } catch (error) {
      console.error(
        "Remove Member error:",
        error.response?.data || error.message
      );
      // Re-throw so the UI can handle specific error messages (403, 404, etc.)
      throw error;
    }
  },
};

export default SocietyService;
