const jwt = require("jsonwebtoken")

/**
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 */

const appError = require("../utils/appError")
const { FAIL } = require("../utils/httpStatusText")
const { generateAccessToken } = require("./authController")

const refreshTokenController = (req, res, next) => {
  const token = req.cookies.refreshToken
  if (!token)
    return next(
      appError.create(undefined, 401, FAIL, { token: "No Token Found" })
    )

  jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
    if (err) {
      return next(
        appError.create(undefined, 401, FAIL, { token: "Token is Expired" })
      )
    }

    const { userId, email, role } = user
    const token = generateAccessToken({ userId, email, role })

    console.log("refreshToken", user)
    res.json({ accessToken: token })
  })
}
module.exports = refreshTokenController
