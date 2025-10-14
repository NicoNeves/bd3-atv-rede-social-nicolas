const express = require("express");

const ejs = require("ejs");

const http = require("http");

const path = require("path");

const socketIo = require("socket.io");

const mongoose = require("mongoose");

const app = express();

const server = http.createServer(app);

const io = socketIo(server);

app.use(express.static(path.join(__dirname, "public")));

app.set("views", path.join(__dirname, "public"));

app.engine("html", ejs.renderFile);

app.use("/", (request, response) => {
  response.render("index.html");
});

function connectDB() {
  let dbUrl = "";

  mongoose.connect(dbUrl);
  mongoose.connection.on(
    "error",
    console.error.bind(console, "connection error:")
  );

  mongoose.connection.once("open", function callBack() {
    console.log("Conectado!");
  });
}

let postagens = [];

connectDB();

//tem q começar com letra maiuscula
let Postagem = mongoose.model("Postagem", {
  titulo: String,
  dataHora: String,
  texto: String,
});

Postagem.find({}) 
  .then((docs) => {
    //async function
    console.log("DOCS:" + docs);
    postagens = docs;
    console.log("Postagens:" + postagens);
  })
  .catch((error) => {
    console.log("ERRO:" + error);
  });

io.on("connection", (socket) => {
  console.log("ID de usuário conectado: " + socket.id); //liga o socketIO

  socket.emit("previousMessage", postagens); //emite mensagem

  socket.on("sendMessage", (data) => {

    let postagem = new Postagem(data);

    postagem
      .save()
      .then(socket.broadcast.emit("receivedMessage", data))
      .catch((error) => {
        console.log("ERRO:" + error);
      });
  });
});

server.listen(3000, () => {
  console.log("SERVIDOR RODANDO EM - http://localhost:3000");
});
