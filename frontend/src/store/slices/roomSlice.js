import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  rooms: [],
  currentRoom: null,
  isLoading: false,
  error: null,
};

export const fetchRooms = createAsyncThunk('room/fetchAll', async (_, thunkAPI) => {
  try {
    const response = await axios.get('/api/rooms');
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Network error. Check your connection.');
  }
});

export const createRoom = createAsyncThunk('room/create', async (roomData, thunkAPI) => {
  try {
    const { auth } = thunkAPI.getState();
    const config = { headers: { Authorization: `Bearer ${auth.user.token}` } };
    const response = await axios.post('/api/rooms', roomData, config);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Network error. Check your connection.');
  }
});

export const endRoom = createAsyncThunk('room/end', async (roomId, thunkAPI) => {
  try {
    const { auth } = thunkAPI.getState();
    const config = { headers: { Authorization: `Bearer ${auth.user.token}` } };
    const response = await axios.delete(`/api/rooms/${roomId}`, config);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Network error. Check your connection.');
  }
});

const roomSlice = createSlice({
  name: 'room',
  initialState,
  reducers: {
    setRoom: (state, action) => {
      state.currentRoom = action.payload;
    },
    updateRoom: (state, action) => {
      if (state.currentRoom && state.currentRoom._id === action.payload._id) {
        state.currentRoom = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRooms.pending, (state) => { state.isLoading = true; })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.isLoading = false;
        state.rooms = action.payload;
      })
      .addCase(createRoom.fulfilled, (state, action) => {
        if (action.payload.roomType === 'public') {
          state.rooms.push(action.payload);
        }
      })
      .addCase(endRoom.fulfilled, (state) => {
        state.currentRoom = null;
      });
  },
});

export const { setRoom, updateRoom } = roomSlice.actions;
export default roomSlice.reducer;
