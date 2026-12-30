const duration = 90 * 60 * 1000;

function startTime(booking) {
  return new Date(booking.date + "T" + booking.time).getTime();
}

export function activeBooking(booking) {
  return booking.status !== "Cancelled" && startTime(booking) + duration > Date.now();
}

export function availableTables(tables, reservations, form) {
  const start = startTime(form);
  if (!(start > Date.now()) || !Number.isInteger(form.guests) || form.guests < 1) return [];

  return tables.filter(table => {
    if (table.status !== "Available" || table.capacity < form.guests) return false;
    return !reservations.some(item =>
      item.id !== form.id && item.table === "T" + table.number &&
      item.status !== "Cancelled" && Math.abs(startTime(item) - start) < duration
    );
  });
}

export function canBook(tables, reservations, form) {
  return availableTables(tables, reservations, form).some(table => "T" + table.number === form.table);
}
