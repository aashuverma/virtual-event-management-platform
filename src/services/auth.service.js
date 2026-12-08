const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const store = require("../data/store");
const config = require("../config/config");

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

const register = async ({ name, email, password, role }) => {
  const normalizedEmail = email.toLowerCase();
  if (store.users.some((user) => user.email === normalizedEmail)) {
    const error = new Error("Email is already registered");
    error.statusCode = 409;
    throw error;
  }

  const user = {
    id: uuidv4(),
    name,
    email: normalizedEmail,
    password: await bcrypt.hash(password, 12),
    role,
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  return publicUser(user);
};

const login = async ({ email, password }) => {
  const user = store.users.find((item) => item.email === email.toLowerCase());
  if (!user || !(await bcrypt.compare(password, user.password))) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const token = jwt.sign({ id: user.id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
  return { token, user: publicUser(user) };
};

module.exports = { register, login };
