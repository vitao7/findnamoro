import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import User from "./models/user.js";
import Like from "./models/like.js";

const app = express();
app.use(cors());
app.use(express.json());

// === CONEXÃO COM O BANCO ===
mongoose.connect("mongodb://127.0.0.1:27017/findnamoro");

// === CADASTRO DE USUÁRIO ===
app.post("/users", async (req, res) => {
  const { nome, sobrenome, email, senha, dataNascimento, preferencia } =
    req.body;

  const existe = await User.findOne({ email });
  if (existe) return res.status(400).send({ error: "E-mail já cadastrado" });

  const novo = await User.create({
    nome,
    sobrenome,
    email,
    senha,
    dataNascimento,
    preferencia,
  });

  res.send(novo);
});

// === LOGIN ===
app.post("/login", async (req, res) => {
  const { email, senha } = req.body;
  const usuario = await User.findOne({ email, senha });
  if (!usuario) return res.status(401).send({ error: "Credenciais inválidas" });
  res.send(usuario);
});

// === LISTAR TODOS OS USUÁRIOS (exceto o logado) ===
app.get("/users/:id", async (req, res) => {
  const { id } = req.params;
  const usuarios = await User.find({ _id: { $ne: id } });
  res.send(usuarios);
});

// === CURTIR OUTRO USUÁRIO ===
app.post("/like", async (req, res) => {
  const { curtidorId, curtidoId } = req.body;

  // Evita curtidas duplicadas
  const existente = await Like.findOne({ curtidorId, curtidoId });
  if (existente) return res.send({ match: false, message: "Já curtiu antes" });

  await Like.create({ curtidorId, curtidoId });

  // Verifica reciprocidade (match)
  const reciproco = await Like.findOne({
    curtidorId: curtidoId,
    curtidoId: curtidorId,
  });

  res.send({ match: !!reciproco });
});

// === LISTAR MATCHES ===
app.get("/matches/:id", async (req, res) => {
  const { id } = req.params;
  const likes = await Like.find({ curtidorId: id });

  const matches = [];
  for (const like of likes) {
    const reciproco = await Like.findOne({
      curtidorId: like.curtidoId,
      curtidoId: id,
    });
    if (reciproco) matches.push(like.curtidoId);
  }

  const usuarios = await User.find({ _id: { $in: matches } });
  res.send(usuarios);
});

app.listen(8080, () =>
  console.log("🚀 Servidor rodando em http://localhost:8080")
);
