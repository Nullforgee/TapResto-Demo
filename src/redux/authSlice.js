
import { createSlice } from "@reduxjs/toolkit";

const testUsers = [
  {
    id: 1,
    name: "client",
    email: "client@tapresto.com",
    passwordHash: "b7827b17b0821b354fabf438d73691c2bf467af7a44c374f8c505a5ee08b0d5d",
    role: "client"
  },
  {
    id: 2,
    name: "manager",
    email: "manager@tapresto.com",
    passwordHash: "61b3ad24336c20515573dc7d875cb9295e8462cec645c3604ac58f1e241e20e0",
    role: "manager"
  },
  {
    id: 4,
    name: "employee",
    email: "employee@tapresto.com",
    passwordHash: "ddd3f2f79cf6a0b55d8cc246a2f7d9a3b8ea452d247ab9bff53dafdbee8aed70",
    role: "employee"
  }
];

const initialState = {
  nextId: 5,
  isAuthenticated: false,
  user: null,
  users: testUsers,
  error: null
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    register: (state, action) => {
      if (!action.payload.passwordHash) {
        state.error = "Enter a password";
        return;
      }
      const exists = state.users.find(
        user => user.email === action.payload.email.trim().toLowerCase()
      );

      if (exists) {
        state.error = "Email already exists";
        return;
      }

      state.users.push({
        name: action.payload.name.trim(),
        passwordHash: action.payload.passwordHash,
        email: action.payload.email.trim().toLowerCase(),
        id: state.nextId++,
        role: "client"
      });

      state.error = null;
    },

    login: (state, action) => {
      const { email, passwordHash } = action.payload;

      const user = state.users.find(
        u => u.email === email.trim().toLowerCase() && u.passwordHash === passwordHash
      );

      if (user && passwordHash) {
        state.user = {
          id: user.id,
          name: user.name,
          email: user.email,
          address: user.address || "",
          phone: user.phone || "",
          role: user.role
        };

        state.isAuthenticated = true;
        state.error = null;
      } else {
        state.error = "Email or password is incorrect";
      }
    },

    logout: state => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    },

    updateProfile: (state, action) => {
      if (state.user) {
        const { name, phone, address } = action.payload;
        const changes = { name: name.trim(), phone, address };
        state.user = {
          ...state.user,
          ...changes
        };

        const index = state.users.findIndex(
          user => user.id === state.user.id
        );

        if (index !== -1) {
          state.users[index] = {
            ...state.users[index],
            ...changes
          };
        }
      }
    },

    clearError: state => {
      state.error = null;
    }
  }
});

export const {
  register,
  login,
  logout,
  updateProfile,
  clearError
} = authSlice.actions;

export default authSlice.reducer;