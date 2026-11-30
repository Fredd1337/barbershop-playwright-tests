export type Contact = { name: string; phone: string; email: string };
export type StaffRole = 'ADMIN' | 'BARBER';
export type Appointment = {
  id: number;
  startsAt: string;
  endsAt: string;
  status: string;
};
export type AppointmentSlots = {
  slots: { startsAt: string; endsAt: string }[];
};
export type StaffAppointment = { id: number; contact: Contact };
