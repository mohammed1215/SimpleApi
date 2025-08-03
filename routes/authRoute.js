const router = require("express").Router()
const multer = require("multer")
const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads")
  },
  filename: (req, file, cb) => {
    const ext = file.mimetype.split("/")[1]
    console.log(file)
    cb(null, Date.now() + "-" + file.fieldname + "." + ext)
  },
})

const fileFilter = (req, file, cb) => {
  const imageType = file.mimetype.split("/")[0]
  if (imageType === "image") {
    return cb(null, true)
  } else {
    return cb(appError.create("this file must be an image", 400, FAIL), false)
  }
}

const upload = multer({
  storage: multerStorage,
  fileFilter,
})

const { body } = require("express-validator")
const {
  createUser,
  login,
  getAllUsers,
} = require("../controllers/authController")
const { authorizing } = require("../middlewares/authorization")
const appError = require("../utils/appError")
const { FAIL } = require("../utils/httpStatusText")
const refreshTokenController = require("../controllers/refreshTokenController")

router.get("/api/users", authorizing, getAllUsers)

router.post(
  "/api/signup",

  upload.single("avatar"),
  createUser
)

router.post("/api/login", login)

router.post("/api/token", refreshTokenController)

module.exports = { authRouter: router }
