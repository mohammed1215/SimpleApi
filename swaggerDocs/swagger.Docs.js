const swaggerUi = require("swagger-ui-express")
const YAML = require("yamljs")
const path = require("path")
const swaggerDocument = YAML.load(path.join(__dirname, "/swagger.yml"))
const router = require("express").Router()

router.use("/api-docs", swaggerUi.serve)
router.get("/api-docs", swaggerUi.setup(swaggerDocument))

module.exports = { swaggerDocRouter: router }
