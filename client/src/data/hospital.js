// Taken from the controllers in Hospital-Management-System/server.
const RECORD = [['POST', ''], ['GET', ''], ['GET', '/:id'], ['PATCH', '/:id'], ['PATCH', '/:id/delete'], ['PATCH', '/:id/restore']]
export const MODULES = [
  ['patients', RECORD],
  ['doctors', [...RECORD, ['GET', '/me/stats']]],
  ['appointments', RECORD],
  ['medical-records', RECORD],
  ['prescriptions', RECORD],
  ['laboratories', RECORD],
  ['laboratory-tests', RECORD],
  ['laboratory-orders', RECORD],
  ['departments', RECORD],
  [
    'auth',
    [
      ['POST', '/register'], ['POST', '/login'], ['POST', '/logout'], ['POST', '/refresh-token'], ['POST', '/forgot-password'],
      ['POST', '/verify-otp'], ['POST', '/reset-password'], ['PATCH', '/change-password'], ['GET', '/profile'], ['GET', '/admin'],
    ],
  ],
]
