const { validationResult, query } = require("express-validator")
const {
  addCourse,
  getCourses,
  deleteCourse,
  updateCourse,
  courseModel,
  getCourseById,
} = require("../models/courseModel")
const { SUCCESS, FAIL, ERROR } = require("../utils/httpStatusText")
const asyncWrapper = require("../middlewares/asyncWrapper")
const appError = require("../utils/appError")
const ApiFeatures = require("../utils/ApiFeatures.js")

exports.courseDelete = (req, res) => {
  deleteCourse(req.params.courseId)
    .then((result) => {
      return res.status(200).json({ status: SUCCESS, data: null })
    })
    .catch((err) => {
      if (err.message === "No Course Found") {
        return res
          .status(404)
          .json({ status: FAIL, data: { course: "Course Not Found" } })
      } else {
        return res
          .status(500)
          .json({ status: ERROR, message: err.message, code: 500 })
      }
    })
}

/**
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 */

exports.getAllCourses = asyncWrapper(async (req, res, next) => {
  const feature = new ApiFeatures(courseModel.find(), req.query)
    .filter()
    .sort()
    .limitFields()
  await feature.paginate(next)

  const courses = await feature.query

  res.status(200).json({
    status: SUCCESS,
    page: req.query.page || 1,
    length: courses.length,
    data: { courses },
  })
})

exports.getOneCourse = asyncWrapper(async (req, res, next) => {
  const course = await getCourseById(req.params.courseId)

  if (course === "course not found") {
    appError.create(course, 404, FAIL)
    throw appError
  }
  // return res.status(404).json({ status: FAIL, data: { course } })
  res.status(200).json({ status: SUCCESS, data: { course } })
})

exports.createCourse = asyncWrapper(async (req, res, next) => {
  const { title, price } = req.body
  const result = validationResult(req)

  if (!result.isEmpty()) {
    const error = appError.create("", 400, FAIL, result.mapped())
    return next(error)
  }

  const course = await addCourse({ title, price })
  res.status(201).json({
    status: SUCCESS,
    data: { course },
  })
})

exports.updateCourse = asyncWrapper(async (req, res, next) => {
  const result = validationResult(req)
  if (!result.isEmpty()) {
    appError.create(undefined, 400, FAIL, result.mapped())
    return next(appError)
  }

  const courseUpdated = await updateCourse(req.params.courseId, req.body)
  res.status(200).json({ status: SUCCESS, data: courseUpdated })
})

exports.getCourseState = asyncWrapper(async (req, res, next) => {
  const stats = await courseModel.aggregate([
    {
      $match: { price: { $gt: 60 } },
    },
    {
      $group: {
        _id: "$price",
        avePrice: { $avg: "$price" },
        minPrice: { $min: "$price" },
        maxPrice: { $max: "$price" },
        totalPrice: { $sum: "$price" },
        courseCount: { $sum: 1 },
      },
    },
    { $addFields: { price: "$_id" } },
    { $sort: { minPrice: -1 } },
    { $match: { maxPrice: { $gt: 70 } } },
  ])

  res.json({ status: "success", data: { stats } })
})

exports.getCoursebyGenre = asyncWrapper(async (req, res, next) => {
  const genre = req.params.genre
  const course = await courseModel.aggregate([
    { $unwind: "$genres" },
    {
      $group: {
        _id: "genres",
        counts: { $sum: 1 },
        movies: { $push: "$name" },
      },
    },
    { $addFields: { genre: "$_id" } },
    { $project: { _id: 0 } },
    { $sort: { count: -1 } },
    { $limit: 6 },
    { $match: { genre } },
  ])
})
