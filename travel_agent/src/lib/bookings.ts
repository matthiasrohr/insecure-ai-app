export interface Booking {
  id: number
  user: string
  trip: string
  status: 'booked' | 'cancelled'
}

const bookings: Booking[] = [
  { id: 1, user: 'anna', trip: 'Hamburg to Oslo', status: 'booked' },
  { id: 2, user: 'ben', trip: 'Berlin to Rome', status: 'booked' },
]

export function find(id: number) {
  return bookings.find((booking) => booking.id === id)
}

export function findFor(user: string, id: number) {
  return bookings.find((booking) => booking.id === id && booking.user === user)
}

export function cancel(id: number) {
  const booking = find(id)
  if (booking) booking.status = 'cancelled'
  return booking ?? 'no such booking'
}
