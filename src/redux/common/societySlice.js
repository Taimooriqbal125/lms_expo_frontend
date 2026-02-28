import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import SocietyService from "../../services/society/SocietyService";
import { handleError } from "../../utils/ErrorHandler";

/**
 * ============================
 * Async Thunks
 * ============================
 */

// Societies thunks
export const getAllSocieties = createAsyncThunk(
    "society/getAll",
    async (params = {}, { rejectWithValue }) => {
        try {
            return await SocietyService.getAllSocieties(params);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const getSocietyById = createAsyncThunk(
    "society/getById",
    async (id, { rejectWithValue }) => {
        try {
            return await SocietyService.getSociety(id);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const createSociety = createAsyncThunk(
    "society/create",
    async (societyData, { rejectWithValue }) => {
        try {
            return await SocietyService.createSociety(societyData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const updateSociety = createAsyncThunk(
    "society/update",
    async ({ id, updatedData }, { rejectWithValue }) => {
        try {
            return await SocietyService.updateSociety(id, updatedData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const deleteSociety = createAsyncThunk(
    "society/delete",
    async (id, { rejectWithValue }) => {
        try {
            await SocietyService.deleteSociety(id);
            return id;
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Member thunks
export const assignCabinetMember = createAsyncThunk(
    "society/assignCabinet",
    async (data, { rejectWithValue }) => {
        try {
            return await SocietyService.assignCabinetMember(data);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const getSocietyMembers = createAsyncThunk(
    "society/getMembers",
    async (societyId, { rejectWithValue }) => {
        try {
            return await SocietyService.getSocietyMembers(societyId);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const joinSociety = createAsyncThunk(
    "society/join",
    async (societyId, { rejectWithValue }) => {
        try {
            return await SocietyService.joinSociety(societyId);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const getMyJoinedSocieties = createAsyncThunk(
    "society/getMyJoined",
    async (_, { rejectWithValue }) => {
        try {
            return await SocietyService.getMyJoinedSocieties();
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const leaveSociety = createAsyncThunk(
    "society/leave",
    async (societyId, { rejectWithValue }) => {
        try {
            await SocietyService.leaveSociety(societyId);
            return societyId;
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const removeMemberFromSociety = createAsyncThunk(
    "society/removeMember",
    async ({ societyId, userId }, { rejectWithValue }) => {
        try {
            await SocietyService.removeMember(societyId, userId);
            return userId; // Return userId to filter out from state
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Event thunks
export const createEvent = createAsyncThunk(
    "society/createEvent",
    async (eventData, { rejectWithValue }) => {
        try {
            return await SocietyService.createEvent(eventData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const getAllEvents = createAsyncThunk(
    "society/getAllEvents",
    async (_, { rejectWithValue }) => {
        try {
            return await SocietyService.getAllEvents();
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const updateEvent = createAsyncThunk(
    "society/updateEvent",
    async ({ eventId, eventData }, { rejectWithValue }) => {
        try {
            return await SocietyService.updateEvent(eventId, eventData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const deleteEvent = createAsyncThunk(
    "society/deleteEvent",
    async (eventId, { rejectWithValue }) => {
        try {
            await SocietyService.deleteEvent(eventId);
            return eventId;
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

// Position thunks
export const getAllPositions = createAsyncThunk(
    "society/getAllPositions",
    async (_, { rejectWithValue }) => {
        try {
            return await SocietyService.getAllPositions();
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const createPosition = createAsyncThunk(
    "society/createPosition",
    async (positionData, { rejectWithValue }) => {
        try {
            return await SocietyService.createPosition(positionData);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

export const deletePosition = createAsyncThunk(
    "society/deletePosition",
    async (positionId, { rejectWithValue }) => {
        try {
            await SocietyService.deletePosition(positionId);
            return positionId;
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);



export const getEventsBySociety = createAsyncThunk(
    "society/getEventsBySociety",
    async (societyId, { rejectWithValue }) => {
        try {
            return await SocietyService.getEventsBySociety(societyId);
        } catch (error) {
            return rejectWithValue(handleError(error));
        }
    }
);

/**
 * ============================
 * Slice
 * ============================
 */

const initialState = {
    societies: [],
    selectedSociety: null,
    members: [],
    events: [],
    positions: [],
    myJoinedSocieties: [], // Track societies student has joined
    loading: false,
    error: null,
    message: null,
};

const societySlice = createSlice({
    name: "society",
    initialState,
    reducers: {
        clearSocietyErrors: (state) => {
            state.error = null;
        },
        clearSocietyMessage: (state) => {
            state.message = null;
        },
        setSelectedSociety: (state, action) => {
            state.selectedSociety = action.payload;
        },
        clearSelectedSociety: (state) => {
            state.selectedSociety = null;
        },
    },
    extraReducers: (builder) => {
        builder


            // ===== Societies =====
            .addCase(getAllSocieties.fulfilled, (state, action) => {
                state.loading = false;
                state.societies = action.payload;
            })
            .addCase(getSocietyById.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedSociety = action.payload;
            })
            .addCase(createSociety.fulfilled, (state, action) => {
                state.loading = false;
                state.societies.push(action.payload);
                state.message = "Society created successfully";
            })
            .addCase(updateSociety.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.societies.findIndex((s) => s.id === action.payload.id);
                if (index !== -1) {
                    state.societies[index] = action.payload;
                }
                state.selectedSociety = action.payload;
                state.message = "Society updated successfully";
            })
            .addCase(deleteSociety.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.societies.findIndex((s) => s.id === action.payload);
                if (index !== -1) {
                    state.societies[index].isActive = false;
                    state.societies[index].inchargeId = null; // Also clear the incharge as per backend logic
                    state.societies[index].incharge = null;
                }
                if (state.selectedSociety?.id === action.payload) {
                    state.selectedSociety.isActive = false;
                    state.selectedSociety.inchargeId = null;
                    state.selectedSociety.incharge = null;
                }
                state.message = "Society deleted successfully";
            })


            // ===== Members =====
            .addCase(assignCabinetMember.fulfilled, (state, action) => {
                state.loading = false;
                state.message = "Cabinet member assigned successfully";
            })
            .addCase(getSocietyMembers.fulfilled, (state, action) => {
                state.loading = false;
                state.members = action.payload;
            })
            .addCase(joinSociety.fulfilled, (state, action) => {
                state.loading = false;
                state.message = "Successfully joined the society";
            })
            .addCase(getMyJoinedSocieties.fulfilled, (state, action) => {
                state.loading = false;
                // API returns { status, data: { memberships: [...] } }
                // The service returns response.data (the full response object)
                state.myJoinedSocieties = action.payload?.data?.memberships || action.payload?.memberships || [];
            })
            .addCase(leaveSociety.fulfilled, (state, action) => {
                state.loading = false;
                // action.payload is the societyId
                state.myJoinedSocieties = state.myJoinedSocieties.filter(
                    (m) => m.societyId !== action.payload
                );
                state.message = "Successfully left the society";
            })
            .addCase(removeMemberFromSociety.fulfilled, (state, action) => {
                state.loading = false;
                state.members = state.members.filter((m) => m.userId !== action.payload);
                state.message = "Member removed successfully";
            })

            // ===== Events =====
            .addCase(createEvent.fulfilled, (state, action) => {
                state.loading = false;
                state.events.push(action.payload);
                state.message = "Event created successfully";
            })
            .addCase(getAllEvents.fulfilled, (state, action) => {
                state.loading = false;
                state.events = action.payload;
            })
            .addCase(getEventsBySociety.fulfilled, (state, action) => {
                state.loading = false;
                state.events = action.payload;
            })
            .addCase(updateEvent.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.events.findIndex((e) => e.id === action.payload.id);
                if (index !== -1) {
                    state.events[index] = action.payload;
                }
                state.message = "Event updated successfully";
            })
            .addCase(deleteEvent.fulfilled, (state, action) => {
                state.loading = false;
                state.events = state.events.filter((e) => e.id !== action.payload);
                state.message = "Event deleted successfully";
            })

            // ===== Positions =====
            .addCase(getAllPositions.fulfilled, (state, action) => {
                state.loading = false;
                state.positions = action.payload;
            })
            .addCase(createPosition.fulfilled, (state, action) => {
                state.loading = false;
                state.positions.push(action.payload.data.position);
                state.message = "Position created successfully";
            })
            .addCase(deletePosition.fulfilled, (state, action) => {
                state.loading = false;
                state.positions = state.positions.filter((p) => p.id !== action.payload);
                state.message = "Position deleted successfully";
            })
            // Loading state for all pending actions
            .addMatcher(
                (action) => action.type.startsWith("society/") && action.type.endsWith("/pending"),
                (state) => {
                    state.loading = true;
                    state.error = null;
                }
            )
            // Error handling for all rejected actions
            .addMatcher(
                (action) => action.type.startsWith("society/") && action.type.endsWith("/rejected"),
                (state, action) => {
                    state.loading = false;
                    state.error = action.payload;
                }
            )
    },
});

export const {
    clearSocietyErrors,
    clearSocietyMessage,
    setSelectedSociety,
    clearSelectedSociety,
} = societySlice.actions;

export default societySlice.reducer;
