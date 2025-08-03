/**
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @returns
 */
exports.getHighestPrices = (req, res, next) => {
  console.log("in the middleware: START")

  console.log("req.query BEFORE modification:", req.query)

  // This is the correct way to modify query parameters in middleware
  // by directly adding/overwriting properties on the existing req.query object.
  req.query["limit"] = "5"
  req.query["sort"] = "-price"

  console.log(Object.getOwnPropertyDescriptor(req, "query"))
  console.log("req.query.limit IMMEDIATELY after setting:", req.query.limit)
  console.log("req.query AFTER modification:", req.query)
  console.log({ query: req.query.limit })

  console.log("in the middleware: END")
  return next()
}
