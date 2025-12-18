import { createSlice, createAsyncThunk  } from '@reduxjs/toolkit';
import UserService from "../../../../services/user-service";

const initialState = {
    loading: false,
    users: [],
    error: ''
}

export const fetchCustomers = createAsyncThunk('user/fetchCustomers', async () => {
    const response = await UserService.getCustomers();
    return response.data;
})

const customerSlice = createSlice({
    name: 'user',
    initialState,
    extraReducers: builder => {
        builder.addCase(fetchCustomers.pending, state => {
            state.loading = true
        })
        builder.addCase(fetchCustomers.fulfilled, (state, action) => {
            state.loading = false
            state.users = action.payload
            state.error = ''
        })
        builder.addCase(fetchCustomers.rejected, (state, action) => {
            state.loading = false
            state.users = []
            state.error = action.error.message
        })
    }
})

export default customerSlice.reducer