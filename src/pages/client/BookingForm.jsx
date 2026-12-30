import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addReservation } from "../../redux/reservationSlice";
import { availableTables, canBook } from "../../utils/booking";
import { today } from "../../utils/date";

export default function BookingForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(state => state.auth.user);
  const tables = useSelector(state => state.tables.tables);
  const { reservations, nextId } = useSelector(state => state.reservations);
  const [form, setForm] = useState({ date: "", time: "", guests: 2, table: "" });
  const choices = availableTables(tables, reservations, form);

  const change = event => {
    const { name, value } = event.target;
    setForm({ ...form, table: "", [name]: name === "guests" ? Number(value) : value });
  };

  const submit = event => {
    event.preventDefault();
    if (!canBook(tables, reservations, form)) return alert("Select a future time and an available table.");
    dispatch(addReservation({
      ...form,
      customer: user.name,
      customerId: user.id,
      customerEmail: user.email,
      status: "Pending"
    }));
    navigate("/reservation-confirmation?id=" + nextId, { replace: true });
  };

  return (
    <form className="booking-form" onSubmit={submit}>
      <h2>Book a table · 90 minutes</h2>
      <label>Date<input required type="date" name="date" min={today()} value={form.date} onChange={change} /></label>
      <label>Time<input required type="time" name="time" value={form.time} onChange={change} /></label>
      <label>Guests<input required type="number" name="guests" min="1" value={form.guests || ""} onChange={change} /></label>
      <label>Available tables
        <select required name="table" value={form.table} onChange={change}>
          <option value="">Choose a table</option>
          {choices.map(table => (
            <option key={table.id} value={"T" + table.number}>T{table.number} · {table.capacity} seats</option>
          ))}
        </select>
      </label>
      <button disabled={!form.table}>Book a table</button>
      {form.date && form.time && !choices.length && (
        <p>No tables available. Try a future time or a smaller group.</p>
      )}
    </form>
  );
}
