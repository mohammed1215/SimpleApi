const { default: mongoose } = require("mongoose")
const validator = require("validator")
const { userRoles } = require("../utils/userRoles")

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, "firstName is required"],
    validate: {
      validator: (value) => validator.isAlpha(value),
      message: "firstName must be letters",
    },
  },
  lastName: {
    type: String,
    required: [true, "lastName is required"],
    validate: [validator.isAlpha, "lastName must be letters"],
  },
  email: {
    type: String,
    unique: [true, "email is used"],
    required: [true, "email is required"],
    validate: [validator.isEmail, "not valid email address"],
  },
  password: {
    type: String,
    required: [true, "password is required"],
    validate: {
      validator: (v) => validator.isLength(v, { min: 6 }),
      message: "password length must be at least 6 characters",
    },
  },
  role: {
    type: String,
    enum: [userRoles.USER, userRoles.ADMIN, userRoles.MANAGER],
    default: userRoles.USER,
  },
  avatar: {
    type: String,
    default: "uploads/profile.png",
  },
})

exports.userModel = mongoose.model("user", userSchema)
