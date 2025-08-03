const router = require("express").Router()

const {
  courseDelete,
  updateCourse,
  createCourse,
  getOneCourse,
  getAllCourses,
  getCourseState,
} = require("../controllers/courseController")
const allowedTo = require("../middlewares/allowedTo")
const { authorizing } = require("../middlewares/authorization")
const { getHighestPrices } = require("../middlewares/getHighestPrices")
const {
  validationMiddleware,
  validateCourseId,
} = require("../middlewares/validationArray")
const { userRoles } = require("../utils/userRoles")

router.route("/highest-price").get(getHighestPrices, getAllCourses)

router.route("/course-stats").get(getCourseState)

//get all courses
router
  .route("/")
  .get(getAllCourses)
  .post(
    authorizing,
    allowedTo(userRoles.MANAGER, userRoles.ADMIN),
    validationMiddleware,
    createCourse
  )

//get single course
router
  .route("/:courseId")
  .get(getOneCourse)
  .patch(authorizing, validationMiddleware, updateCourse)
  .delete(
    authorizing,
    allowedTo(userRoles.ADMIN, userRoles.MANAGER),
    validateCourseId,
    courseDelete
  )

module.exports = { router }
