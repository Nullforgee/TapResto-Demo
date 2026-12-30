import { render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { createHash } from "crypto";
import App from "./App";
import store from "./redux/store";
import { login, logout, register } from "./redux/authSlice";
import { addToCart, clearCart, removeFromCart, updateQuantity } from "./redux/cartSlice";
import { placeOrder } from "./redux/checkout";
import { addOrder, deleteOrder, updateOrder } from "./redux/orderSlice";
import { loadDemo } from "./redux/storage";
import { addTable, updateTable, deleteTable } from "./redux/tableSlice";
import { addReservation, updateReservation, deleteReservation } from "./redux/reservationSlice";
import { addPayment, updatePayment, deletePayment } from "./redux/paymentSlice";
import { addInventory, updateInventory, deleteInventory } from "./redux/inventorySlice";
import { addCustomer, updateCustomer, deleteCustomer } from "./redux/customerSlice";
import { addEmployee, updateEmployee, deleteEmployee } from "./redux/employeeSlice";
import { addDish, updateDish, deleteDish } from "./redux/dishSlice";
import { canBook } from "./utils/booking";

const { dispatch, getState } = store;
const [salmon, salad] = getState().dishes.dishes;
const hash = value => createHash("sha256").update(value).digest("hex");

function signIn(role) {
  const password = role[0].toUpperCase() + role.slice(1) + "123";
  dispatch(login({ email: role + "@tapresto.com", passwordHash: hash(password) }));
}

beforeEach(() => {
  dispatch(logout());
});

test("registration normalizes emails, keeps IDs unique and restores only the active session", () => {
  const data = { name: "Sam", email: "Sam@example.com", passwordHash: hash("demo123") };
  dispatch(register(data));
  dispatch(register({ ...data, email: " sam@example.com " }));
  expect(getState().auth.error).toMatch(/already/);
  const users = getState().auth.users;
  expect(new Set(users.map(user => user.id)).size).toBe(users.length);
  dispatch(login({ ...data, passwordHash: "wrong" }));
  expect(getState().auth.isAuthenticated).toBe(false);
  dispatch(login(data));
  expect(loadDemo().auth.user.email).toBe("sam@example.com");
  expect(JSON.stringify(loadDemo())).not.toMatch(/demo123|Client123|Manager123|Employee123/);
  dispatch(logout());
  expect(loadDemo().auth.user).toBeNull();
});

test("cart merges dishes, rejects invalid quantities and clears across sessions", () => {
  signIn("client");
  dispatch(addToCart(salmon));
  dispatch(addToCart(salmon));
  dispatch(updateQuantity({ id: salmon.id, quantity: 0 }));
  expect(getState().cart.items[0].quantity).toBe(2);
  dispatch(removeFromCart(salmon.id));
  expect(getState().cart.items).toEqual([]);
  dispatch(addToCart(salad));
  dispatch(clearCart());
  expect(getState().cart.items).toEqual([]);
  dispatch(addToCart(salmon));
  dispatch(logout());
  expect(loadDemo().cart.items).toEqual([]);
});

test("checkout preserves lines and ownership, creates one payment and rejects a repeated submit", () => {
  signIn("client");
  dispatch(addToCart(salmon));
  dispatch(addToCart(salad));
  dispatch(updateQuantity({ id: salmon.id, quantity: 3 }));
  const form = { name: "Sam", phone: "0612345678", address: "Rabat", paymentMethod: "Card" };
  const id = dispatch(placeOrder(form));
  expect(dispatch(placeOrder(form))).toBeUndefined();
  dispatch(updateOrder({ id, status: "Completed" }));
  const order = getState().orders.orders.find(item => item.id === id);
  expect(order).toMatchObject({ quantity: 4, total: 510, phone: form.phone, address: form.address,
    customerEmail: "client@tapresto.com", paymentMethod: "Card", status: "Completed" });
  expect(order.dishes.map(item => item.quantity)).toEqual([3, 1]);
  expect(order.dishes[0]).toMatchObject({ id: salmon.id, image: salmon.image, price: salmon.price });
  const payments = getState().payments.payments.filter(item => item.order === order.number);
  expect(payments).toHaveLength(1);
  expect(payments[0]).toMatchObject({ status: "Pending", amount: 510, customerId: 1 });
});

test("order references are unique after deletion and empty orders are rejected", () => {
  const previous = getState().orders.orders;
  dispatch(deleteOrder(previous[0].id));
  dispatch(addOrder({ dishes: [] }));
  dispatch(addOrder(previous[1]));
  const orders = getState().orders.orders;
  expect(orders).toHaveLength(previous.length);
  expect(new Set(orders.map(item => item.number)).size).toBe(orders.length);
});

test("reservations check time, capacity, cancellations, self-edits and midnight overlap", () => {
  const tables = getState().tables.tables;
  const booking = { id: 8, date: "2099-01-01", time: "23:30", guests: 2, table: "T1", status: "Pending" };
  const check = changes => canBook(tables, [booking], { ...booking, ...changes });
  expect(check({})).toBe(true);
  expect(check({ guests: 3 })).toBe(false);
  expect(check({ table: "T2" })).toBe(false);
  expect(check({ date: "2000-01-01" })).toBe(false);
  expect(check({ id: 9, date: "2099-01-02", time: "00:59" })).toBe(false);
  expect(check({ id: 9, date: "2099-01-02", time: "01:00" })).toBe(true);
  expect(canBook(tables, [{ ...booking, status: "Cancelled" }], { ...booking, id: 9 })).toBe(true);
});

test.each([
  ["guest", "/orders", "/login"],
  ["employee", "/inventory", "/employee-dashboard"],
  ["employee", "/payments", "/employee-dashboard"],
  ["client", "/dashboard", "/home"],
  ["manager", "/menu", "/dashboard"]
])("%s requesting %s reaches %s", async (role, path, expected) => {
  if (role !== "guest") signIn(role);
  window.history.replaceState({}, "", path);
  render(<Provider store={store}><App /></Provider>);
  await waitFor(() => expect(window.location.pathname).toBe(expected));
  expect(screen.getAllByRole("heading").length).toBeGreaterThan(0);
});

test.each([
  ["tables", addTable, updateTable, deleteTable, { number: 12, capacity: 2 }, { capacity: 4 }],
  ["reservations", addReservation, updateReservation, deleteReservation, { table: "T1" }, { guests: 2 }],
  ["payments", addPayment, updatePayment, deletePayment, { order: "ORD-020" }, { status: "Paid" }],
  ["inventory", addInventory, updateInventory, deleteInventory, { name: "Flour" }, { quantity: 5 }],
  ["customers", addCustomer, updateCustomer, deleteCustomer, { name: "Ali" }, { name: "Amal" }],
  ["employees", addEmployee, updateEmployee, deleteEmployee, { name: "Noor" }, { salary: 5000 }],
  ["dishes", addDish, updateDish, deleteDish, { name: "Soup" }, { price: 25 }]
])("%s supports CRUD without recycling IDs", (key, add, update, remove, record, changes) => {
  const items = () => getState()[key][key];
  const count = items().length;
  dispatch(add(record));
  const created = items()[count];
  expect(created).toMatchObject(record);
  dispatch(update({ ...created, ...changes }));
  expect(items()[count]).toMatchObject(changes);
  dispatch(remove(created.id));
  expect(items()).toHaveLength(count);
  dispatch(add(record));
  expect(items()[count].id).toBeGreaterThan(created.id);
  dispatch(remove(items()[count].id));
});
