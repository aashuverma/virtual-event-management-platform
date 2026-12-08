const jwt = require("jsonwebtoken");
const config = require("../config/config");
const store = require("../data/store");

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const match =
    typeof authHeader === "string"
      ? authHeader.match(/^Bearer ([^\s]+)$/)
      : null;

  if (!match) {
    return res
      .status(401)
      .json({ success: false, message: "Authentication token is required" });
  }

  try {
    const token = match[1];
    const payload = jwt.verify(token, config.jwtSecret);
    const user = store.users.find((item) => item.id === payload.id);
    if (!user)
      return res
        .status(401)
        .json({ success: false, message: "Invalid authentication token" });

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
};
