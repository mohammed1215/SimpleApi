const jwt = require("jsonwebtoken")

const appError = require("../utils/appError")
const { FAIL } = require("../utils/httpStatusText")

/**
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 */
function authorizing(req, res, next) {
  const token =
    req.headers["authorization"] && req.headers["authorization"].split(" ")[1]

  console.log("from authorizing", req.headers["authorization"])

  console.log(token)

  if (!token) {
    const error = appError.create(
      undefined, // No top-level message
      401,
      FAIL,
      { authorization: "Bearer token is required" } // Data object with key/value
    )
    return next(error)
  }
  console.log("after two check", token)

  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
    if (err) {
      console.log("in error", err.message)
      const error = appError.create(
        undefined, // No top-level message
        401,
        FAIL,
        { token: "Invalid or expired token" } // Data object with key/value
      )
      return next(error)
    }
    console.log("after two check", token)

    req.user = user
    next()
  })
}

module.exports = { authorizing }
