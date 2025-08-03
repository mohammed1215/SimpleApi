const bcrypt = require("bcrypt")
const { validationResult } = require("express-validator")
const jwt = require("jsonwebtoken")

const { userModel } = require("../models/userModel")
const appError = require("../utils/appError")
const { ERROR, SUCCESS, FAIL } = require("../utils/httpStatusText")
const asyncWrapper = require("../middlewares/asyncWrapper")
const { refreshTokens } = require("../models/RefreshTokenModel")
const { userRoles } = require("../utils/userRoles")

exports.getAllUsers = asyncWrapper(async (req, res, next) => {
  console.log(req.headers["authorization"] ?? "No Authorization Headers")

  const limit = req.query.limit || 3
  const page = req.query.page || 1

  const users = await userModel
    .find({}, { __v: 0, password: 0 })
    .limit(limit)
    .skip((page - 1) * limit)

  res.status(200).json({ status: SUCCESS, data: { users } })
})

/**
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 */

exports.createUser = asyncWrapper(async (req, res, next) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    const errorsArray = appError.create(
      "validation Failed",
      400,
      FAIL,
      errors.mapped()
    )
    return next(errorsArray)
  }

  const { firstName, lastName, email, password, role } = req.body

  const emailResult = await userModel.findOne({ email })

  if (emailResult) {
    const error = appError.create("email is used", 409, ERROR)
    return next(error)
  }
  console.log(req.file)

  const avatar = req.file?.filename || "profile.png"

  const hashedPassword = await bcrypt.hash(password, 12)
  console.log(req.file?.originalname.split("."))
  const newUser = new userModel({
    firstName,
    lastName,
    password: hashedPassword,
    email,
    role,
    avatar,
  })

  await newUser.save()

  const accessToken = this.generateAccessToken({
    userId: newUser._id,
    email: newUser.email,
    role: newUser.role,
  })
  const refreshToken = jwt.sign(
    {
      userId: newUser._id,
      email: newUser.email,
      role: newUser.role,
    },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: "4d" }
  )

  const addRefreshToken = new refreshTokens({ token: refreshToken })

  await addRefreshToken.save()

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    expires: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
  })

  return res.status(201).json({
    status: SUCCESS,
    data: { user: newUser, accessToken: accessToken },
  })
})

exports.generateAccessToken = (data) => {
  return jwt.sign(data, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: "10m",
  })
}

exports.login = asyncWrapper(async (req, res, next) => {
  const { email, password } = req.body

  const user = await userModel.findOne({ email }, { __v: 0 })

  if (!user) {
    const error = appError.create("User Not Found", 404, FAIL, {
      email: "User Not Found",
    })
    return next(error)
  }

  const match = await bcrypt.compare(password, user.password)

  if (!match) {
    const error = appError.create("Password isn't Correct", 400, FAIL, {
      password: "Password isn't Correct",
    })
    return next(error)
  }

  const accessToken = this.generateAccessToken({
    userId: user._id,
    email: user.email,
    role: user.role,
  })
  const refreshToken = jwt.sign(
    { userId: user._id, email: user.email, role: user.role },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: "4d" }
  )

  const addRefreshToken = new refreshTokens({ token: refreshToken })

  await addRefreshToken.save()

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    expires: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
  })

  return res.status(201).json({ status: SUCCESS, data: { accessToken } })
})
