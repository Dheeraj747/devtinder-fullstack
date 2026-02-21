const validator = require('validator');

/**
 * Validates signup payload. Throws on error.
 */
function validateSignup(body) {
  const { firstName, lastName, email, password } = body;

  if (!firstName || firstName.trim().length === 0)
    throw new Error('First name is required.');
  if (firstName.length > 50)
    throw new Error('First name must be under 50 characters.');

  if (!lastName || lastName.trim().length === 0)
    throw new Error('Last name is required.');
  if (lastName.length > 50)
    throw new Error('Last name must be under 50 characters.');

  if (!email || !validator.isEmail(email))
    throw new Error('A valid email is required.');

  if (!password || !validator.isStrongPassword(password))
    throw new Error('Password must be at least 8 characters and include uppercase, number, and symbol.');
}

/**
 * Validates login payload. Throws on error.
 */
function validateLogin(body) {
  const { email, password } = body;
  if (!email || !validator.isEmail(email)) throw new Error('Valid email is required.');
  if (!password) throw new Error('Password is required.');
}

/**
 * Returns true if all keys in req.body are allowed to be edited.
 */
const ALLOWED_EDIT_FIELDS = ['firstName', 'lastName', 'age', 'photoUrl'];

function validateEditUser(body) {
  return Object.keys(body).every((key) => ALLOWED_EDIT_FIELDS.includes(key));
}

/**
 * Validates a new password. Throws on error.
 */
function validatePassword(password) {
  if (!validator.isStrongPassword(password))
    throw new Error('New password must be strong (uppercase, number, symbol, min 8 chars).');
}

module.exports = { validateSignup, validateLogin, validateEditUser, validatePassword };
