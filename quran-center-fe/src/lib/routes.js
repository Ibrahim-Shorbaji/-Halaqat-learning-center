/** Students live on /portal, staff on /dashboard — bouncing everyone to
 *  /dashboard would loop a student off a page they are not allowed on. */
export const homeFor = (role) => (role === 'STUDENT' ? '/portal' : '/dashboard')
