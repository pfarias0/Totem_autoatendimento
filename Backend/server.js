const express = require("express");
const app = express();

const { pool, poolConnect } = require("./database");

const pedidosRoutes = require("./routes/pedidos");

app.use(express.json());
app.use(express.static("public"));

app.use("/api", pedidosRoutes);     //esboço de API

app.get("/teste", (req, res) => {
    res.send("Servidor funcionando!");
});

const loginRoutes = require("./routes/login");

app.use("/api", loginRoutes);



app.get("/admin", (req,res) => {
    res.sendFile(__dirname + "/public/admin.html")
});

app.get("/cadastro", (req,res) =>{
    res.sendFile(__dirname + "/public/cadastro.html")
})

app.get("/pedidos", (req,res) =>{
    res.sendFile(__dirname + "/public/pedidos.html")
})

app.get("/login", (req,res) =>{
    res.sendFile(__dirname + "/public/login.html")
})

poolConnect //conexão com o banco
    .then(() => {
        console.log("Banco conectado com sucesso!");        //res que vem do servidor

        app.listen(3000, () => {
            console.log("Servidor rodando na porta 3000");
        });
    })
    .catch(erro => {
        console.log("Erro na conexão:", erro);
    });