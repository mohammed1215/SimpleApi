const { courseModel } = require("../models/courseModel")
const appError = require("./appError")
const { ERROR } = require("./httpStatusText")

class ApiFeatures {
  //model.find() , req.query
  constructor(query, queryStr) {
    this.query = query
    this.queryStr = queryStr
  }

  //filteration
  filter() {
    // let queryObj = { ...req.query }
    const excluding = ["limit", "page", "sort", "fields"]
    // // get the objects to filter with

    let queryString = JSON.stringify(this.queryStr)

    console.log({ queryString })
    console.log({ queryStr: this.queryStr })

    queryString = queryString.replace(
      /\b(gte|lte|lt|gt)\b/g,
      (match) => `$${match}`
    )

    const queryObj = JSON.parse(queryString)

    excluding.forEach((el) => {
      delete queryObj[el]
    })

    console.log("After filterting and adding gte", { queryObj })
    this.query = this.query.find(queryObj)
    return this
  }

  sort() {
    let sort = this.queryStr.sort || "createdAt"
    delete this.queryStr.sort
    sort = sort.replaceAll(",", " ")
    this.query = this.query.sort(sort)
    return this
  }

  limitFields() {
    const fields = this.queryStr.fields?.split(",").join(" ") || "-__v"
    delete this.queryStr.fields
    this.query = this.query.select(fields)
    return this
  }

  async paginate(next) {
    //pagination
    const limit = +this.queryStr.limit || 10
    const page = +this.queryStr.page || 1

    //query features
    const skip = (page - 1) * limit
    this.query = this.query.limit(limit).skip(skip)

    const maxDocs = await courseModel.countDocuments()

    console.log({ skip })
    console.log({ maxDocs })
    console.log({ limit })

    if ((page - 1) * limit >= maxDocs) {
      throw Error("this page isn't found")
    }

    // const courses = await coursesQuery

    return this
  }
}

module.exports = ApiFeatures
