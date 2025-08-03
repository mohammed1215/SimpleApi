const { default: mongoose } = require("mongoose")

const coursesSchema = new mongoose.Schema(
  {
    title: {
      type: String,
    },
    price: {
      type: Number,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

coursesSchema.virtual("durationInHourse").get(function () {
  return this.price - 10
})

courseModel = mongoose.model("course", coursesSchema)

exports.courseModel = mongoose.model("course", coursesSchema)

exports.addCourse = async ({ title, price }) => {
  const course = new courseModel({ title, price })
  await course.save()
  return course
}

exports.getCourses = (limit, page, queryObj) => {
  // console.log(queryObj)
  //#region sort code

  //#endregion

  //#region fields

  //#endregion

  return this.courseModel
    .find(queryObj)
    .select(fields)
    .sort(sort)
    .limit(limit)
    .skip((page - 1) * limit)
}

exports.getCourseById = async (_id) => {
  const course = await this.courseModel.findById(_id, { __v: 0 })
  if (!course) {
    return "course not found"
  }
  return course
}

exports.deleteCourse = async (_id) => {
  const result = await this.courseModel.findOneAndDelete({ _id })
  if (result) return result
  else throw Error("No Course Found")
}

exports.updateCourse = async (_id, { title, price }) => {
  const result = await this.courseModel.updateOne({ _id }, { title, price })

  return result
}
