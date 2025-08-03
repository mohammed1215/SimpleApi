const { userModel } = require("../models/userModel")
const appError = require("../utils/appError")
const { FAIL } = require("../utils/httpStatusText")

module.exports = (...roles) => {
  return async (req, res, next) => {
    if (roles.includes(req.user.role)) {
      next()
    } else {
      const error = appError.create(undefined, 403, FAIL, {
        authorization: "unauthorized",
      })
      next(error)
    }
  }
}
