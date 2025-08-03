/**
 * Wraps an asynchronous Express route handler to catch errors and pass them to the Express error handling middleware.
 *
 * @param {import('express').RequestHandler} asyncFn - The asynchronous Express request handler function.
 * @returns {import('express').RequestHandler} A new Express request handler.
 */

module.exports = (asyncFn) => {
  return (req, res, next) => {
    Promise.resolve(asyncFn(req, res, next)).catch((err) => {
      console.log("from asyncWrapper", err.message)
      next(err)
    })
  }
}

/*
return (req,res,next)=>{
  
  return (req, res, next) => {
  getOneCourse(req.params.courseId).then((course) => {
    if (course === "course not found")
      return res
        .status(404)
        .json({ status: FAIL, data: { course: err.message } })
    return res.json({ status: SUCCESS, data: { course } })
  })
}
*/
