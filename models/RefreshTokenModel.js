const { default: mongoose } = require("mongoose")

const tokenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
  },
})

exports.refreshTokens = mongoose.model("refresh_token", tokenSchema)
