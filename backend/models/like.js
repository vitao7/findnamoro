import mongoose from "mongoose";

const likeSchema = new mongoose.Schema({
  curtidorId: String,
  curtidoId: String,
});

export default mongoose.model("Like", likeSchema);
