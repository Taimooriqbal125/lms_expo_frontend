import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    isGlobalLoading: false,
};

const uiSlice = createSlice({
    name: "ui",
    initialState,
    reducers: {
        setGlobalLoading: (state, action) => {
            state.isGlobalLoading = action.payload;
        },
    },
});

export const { setGlobalLoading } = uiSlice.actions;
export default uiSlice.reducer;
