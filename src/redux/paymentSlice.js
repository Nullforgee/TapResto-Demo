
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  nextId: 3,
  payments: [
    {
      id: 1,
      order: "ORD-001",
      customer: "Amine El Fassi",
      customerEmail: "amine@example.com",
      amount: 220,
      method: "Cash",
      status: "Paid",
      date: "2026-12-15"
    },
    {
      id: 2,
      order: "ORD-002",
      customer: "Sara Benali",
      customerEmail: "sara@example.com",
      amount: 65,
      method: "Card",
      status: "Pending",
      date: "2026-12-16"
    }
  ]
};

const paymentSlice = createSlice({
  name: "payments",
  initialState,
  reducers: {
    addPayment: (state, action) => {
      if (state.payments.some(item => item.order === action.payload.order)) return;
      state.payments.push({ ...action.payload, id: state.nextId++ });
    },

    updatePayment: (state, action) => {
      const index = state.payments.findIndex(
        payment => payment.id === action.payload.id
      );

      if (index !== -1) {
        state.payments[index] = action.payload;
      }
    },

    deletePayment: (state, action) => {
      state.payments = state.payments.filter(
        payment => payment.id !== action.payload
      );
    }
  }
});

export const {
  addPayment,
  updatePayment,
  deletePayment
} = paymentSlice.actions;

export default paymentSlice.reducer;
