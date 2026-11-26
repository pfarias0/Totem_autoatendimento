const express = require("express");
const app = express();

const { pool, poolConnect } = require("./database");

const pedidosRoutes = require("./routes/pedidos");

app.use(express.json());
app.use(express.static("public"));

app.use("/api", pedidosRoutes);

app.get("/teste", (req, res) => {
    res.send("Servidor funcionando!");
});

poolConnect
    .then(() => {
        console.log("Banco conectado com sucesso!");

        app.listen(3000, () => {
            console.log("Servidor rodando na porta 3000");
        });
    })
    .catch(erro => {
        console.log("Erro na conexão:", erro);
    });