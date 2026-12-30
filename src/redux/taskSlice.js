import { createSlice } from "@reduxjs/toolkit";

const taskSlice = createSlice({
  name: "tasks",
  initialState: [
    { id: 1, title: "Prepare the dining room", done: false },
    { id: 2, title: "Check the tables", done: true },
    { id: 3, title: "Prepare customer orders", done: false }
  ],
  reducers: {
    setTasks: (state, action) => action.payload
  }
});

export const { setTasks } = taskSlice.actions;
export default taskSlice.reducer;
