import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  nome: String,
  sobrenome: String,
  email: String,
  senha: String,
  dataNascimento: String,
  preferencia: String,
});

export default mongoose.model("User", userSchema);
