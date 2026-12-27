// The main path through Mero-Event/server/prisma/schema.prisma.
export const STEPS = [
  { model: 'Event', fields: ['title', 'eventDate', 'venue', 'guestCount'], link: 'has many' },
  { model: 'EventRequest', fields: ['items', 'photos', 'responseDeadline'], states: ['Draft', 'Open', 'Awarded'], link: 'invites many' },
  { model: 'VendorInvitation', fields: ['vendor', 'invitedAt', 'viewedAt'], states: ['Invited', 'Viewed', 'Declined'], link: 'gets one' },
  { model: 'Bid', fields: ['items', 'totalAmount', 'validUntil'], states: ['Submitted', 'Selected', 'Rejected'], link: 'becomes one' },
  { model: 'Booking', fields: ['vendor', 'bookingAmount', 'confirmedAt'], states: ['Confirmed', 'In progress', 'Completed'], link: 'takes many' },
  { model: 'Payment', fields: ['amount', 'paidAt'], states: ['Cash', 'Bank', 'eSewa', 'Khalti'] },
]
