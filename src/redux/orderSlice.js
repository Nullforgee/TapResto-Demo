
import { createSlice } from "@reduxjs/toolkit";

export const orderNumber = id => "ORD-" + String(id).padStart(3, "0");

const initialState = {
  nextId: 3,
  orders: [
    {
      id: 1,
      number: "ORD-001",
      customer: "Amine El Fassi",
      customerEmail: "amine@example.com",
      dishes: [
        { id: 1, name: "Grilled Salmon", image: "/images/dishes/Grilled Salmon.jpeg", price: 145, quantity: 1 },
        { id: 2, name: "Caesar Salad", image: "/images/dishes/Caesar Salad.jpeg", price: 75, quantity: 1 }
      ],
      quantity: 2,
      total: 220,
      status: "Preparing",
      date: "2026-12-12"
    },
    {
      id: 2,
      number: "ORD-002",
      customer: "Sara Benali",
      customerEmail: "sara@example.com",
      dishes: [
        { id: 3, name: "Chocolate Fondant", image: "/images/dishes/Chocolate Fondant.jpeg", price: 65, quantity: 1 }
      ],
      quantity: 1,
      total: 65,
      status: "Completed",
      date: "2026-12-12"
    }
  ]
};

const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    addOrder: (state, action) => {
      const { dishes } = action.payload;
      if (!dishes?.length || dishes.some(dish => !Number.isInteger(dish.quantity) || dish.quantity < 1)) return;

      const id = state.nextId++;
      state.orders.push({
        ...action.payload,
        id,
        number: orderNumber(id)
      });
    },

    updateOrder: (state, action) => {
      const index = state.orders.findIndex(
        (item) => item.id === action.payload.id
      );

      if (index !== -1) {
        Object.assign(state.orders[index], action.payload);
      }
    },

    deleteOrder: (state, action) => {
      state.orders = state.orders.filter(
        (item) => item.id !== action.payload
      );
    },

    setOrders: (state, action) => {
      state.orders = action.payload;
      state.nextId = Math.max(state.nextId, ...action.payload.map(item => item.id + 1));
    }
  }
});

export const { addOrder, updateOrder, deleteOrder, setOrders } = orderSlice.actions;
export default orderSlice.reducer;
