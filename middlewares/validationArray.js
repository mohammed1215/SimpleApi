const { body } = require("express-validator")

exports.validationMiddleware = [
  body("title")
    .notEmpty()
    .withMessage("Title is Required")
    .isAlpha("en-US")
    .withMessage("Title Must be Letters"),
  body("price")
    .notEmpty()
    .withMessage("Price is Required")
    .isInt({ min: 0 })
    .withMessage("Price Value Must be greater or equal to 0"),
]

exports.validateCourseId = [
  body("").custom((value, { req }) => {
    if (req.params.courseId) {
      return true
    }
    throw Error("Id isn't valid")
  }),
]
