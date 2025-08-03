require("dotenv").config()

const express = require("express")
const cors = require("cors")
const { default: mongoose } = require("mongoose")
const cookieParser = require("cookie-parser")
const path = require("path")

const { router: coursesRouter } = require("./routes/coursesRoute")
const { ERROR } = require("./utils/httpStatusText")
const { authRouter } = require("./routes/authRoute")
const { swaggerDocRouter } = require("./swaggerDocs/swagger.Docs")

const app = express()

const db_url = process.env.MONGO_URL

app.set("query parser", "extended")

app.use("/uploads", express.static(path.join(__dirname, "uploads")))
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

mongoose
  .connect(db_url)
  .then(() => [console.log("MongoDB Connected successfully")])

//routes
app.use("/api/courses", coursesRouter)
app.use(authRouter)
app.use(swaggerDocRouter)

// handling not existing routes
app.use((req, res) => {
  res
    .status(404)
    .json({ status: ERROR, message: "This resource is not available" })
})

//handling any unhandled errors
app.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({
    status: err.statusText || ERROR,
    message: err.message,
    code: err.statusCode || 500,
    data: err.data,
  })
})

app.listen(process.env.PORT || 5000, (err) => {
  console.log("Listening on port 5000")
})
