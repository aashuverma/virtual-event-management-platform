const express = require("express");
const controller = require("../controllers/auth.controller");
const {
  registerValidation,
  loginValidation,
} = require("../validators/auth.validator");
const validate = require("../middleware/validation.middleware");

const router = express.Router();
router.post("/register", registerValidation, validate, controller.register);
router.post("/login", loginValidation, validate, controller.login);

module.exports = router;
