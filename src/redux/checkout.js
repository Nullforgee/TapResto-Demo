import { addOrder, orderNumber } from "./orderSlice";
import { addPayment } from "./paymentSlice";
import { clearCart } from "./cartSlice";
import { today } from "../utils/date";

export function orderTotals(dishes) {
  const quantity = dishes.reduce((sum, dish) => sum + dish.quantity, 0);
  const total = dishes.reduce((sum, dish) => sum + dish.price * dish.quantity, 0);
  return { quantity, total: Number(total.toFixed(2)) };
}

export const placeOrder = form => (dispatch, getState) => {
  const { auth, cart, orders } = getState();
  if (auth.user?.role !== "client" || !cart.items.length) return;

  const id = orders.nextId;
  const customer = form.name.trim();
  const customerEmail = auth.user.email;
  const customerId = auth.user.id;
  const date = today();
  const dishes = cart.items.map(({ id, name, image, price, quantity }) => ({
    id, name, image, price, quantity
  }));
  const { quantity, total } = orderTotals(dishes);
  dispatch(addOrder({
    customer, customerEmail, customerId, date, dishes, quantity, total,
    phone: form.phone,
    address: form.address,
    paymentMethod: form.paymentMethod,
    notes: form.notes,
    status: "Pending"
  }));
  dispatch(addPayment({
    order: orderNumber(id),
    customer, customerEmail, customerId, date,
    amount: total,
    method: form.paymentMethod,
    status: "Pending"
  }));
  dispatch(clearCart());
  return id;
};
