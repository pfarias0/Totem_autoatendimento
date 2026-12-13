
const express = require("express");
const router = express.Router();

const { sql, pool, poolConnect } = require("../database");

// BUSCAR PRODUTOS
router.get("/produtos", async (req, res) => {
    try {
        await poolConnect;

        const resultado = await pool.request().query(`
            SELECT id, nome, preco
            FROM Produtos
        `);

        res.json(resultado.recordset);

    } catch (erro) {
        console.log(erro);
        res.status(500).json({ erro: "Erro ao buscar produtos" });
    }
});


// CADASTRAR PEDIDO
router.post("/pedidos", async (req, res) => {

    let transaction;
    let iniciou = false;

    try {
        await poolConnect;

        const { numero_mesa, id_usuario, produtos } = req.body;

        const resultadoUsuario = await pool.request()   //Para verificar se o usuario existe
        .input("id_usuario", sql.Int, id_usuario)
        .query(`
            SELECT id
            FROM usuarios
            WHERE id = @id_usuario
        `);

const usuarioExiste = resultadoUsuario.recordset.length > 0;

        if (
            !Number.isInteger(numero_mesa) ||
            !Number.isInteger(id_usuario) ||
            !Array.isArray(produtos) ||
            !usuarioExiste ||
            produtos.length === 0
            ) {
                return res.status(400).json({
                    erro: "Dados do pedido inválidos"
                });
        }

        for (const item of produtos) {
            if (
                !Number.isInteger(item.id_produto) ||
                !Number.isInteger(item.quantidade) ||
                item.quantidade <= 0
            ) {
                return res.status(400).json({
                    erro: "Produto ou quantidade inválida"
                });
            }
        }

        // INICIAR TRANSAÇÃO
        transaction = new sql.Transaction(pool);
        await transaction.begin();
        iniciou = true;

        let valorTotal = 0;
        const itens = [];

        // CONSULTAR PREÇOS DOS PRODUTOS
        for (const item of produtos) {

            const resultado = await new sql.Request(transaction)
                .input("id_produto", sql.Int, item.id_produto)
                .query(`
                    SELECT id, preco
                    FROM Produtos
                    WHERE id = @id_produto
                `);

            if (resultado.recordset.length === 0) {
                throw new Error(
                    `Produto ${item.id_produto} não encontrado`
                );
            }

            const produto = resultado.recordset[0];
            const preco = Number(produto.preco);

            valorTotal += preco * item.quantidade;

            itens.push({
                id_produto: produto.id,
                quantidade: item.quantidade,
                preco: preco
            });
        }

        // INSERIR PEDIDO
        const hora = new Date().toLocaleTimeString("pt-BR", {
            hour12: false
        });

        const resultadoPedido = await new sql.Request(transaction)
            .input("valor_total", sql.Decimal(10, 2), valorTotal)
            .input("numero_mesa", sql.Int, numero_mesa)
            .input("status", sql.VarChar(15), "Pendente")
            .input("hora", sql.VarChar(8), hora)
            .input("id_usuario", sql.Int, id_usuario)
            .query(`
                INSERT INTO Pedidos
                (valor_total, numero_mesa, status, hora, id_usuario)
                OUTPUT INSERTED.id
                VALUES
                (@valor_total, @numero_mesa, @status, @hora, @id_usuario)
            `);

        const idPedido = resultadoPedido.recordset[0].id;

        // INSERIR PRODUTOS DO PEDIDO
        for (const item of itens) {

            await new sql.Request(transaction)
                .input("valor_unitario", sql.Decimal(10, 2), item.preco)
                .input("quantidade", sql.Int, item.quantidade)
                .input("id_produto", sql.Int, item.id_produto)
                .input("id_pedido", sql.Int, idPedido)
                .query(`
                    INSERT INTO Produtos_Pedidos
                    (valor_unitario, quantidade, id_produto, id_pedido)
                    VALUES
                    (@valor_unitario, @quantidade, @id_produto, @id_pedido)
                `);
        }

        // CONFIRMAR TRANSAÇÃO
        await transaction.commit();
        iniciou = false;

        res.status(201).json({
            mensagem: "Pedido cadastrado com sucesso!",
            id_pedido: idPedido,
            valor_total: valorTotal
        });

    } catch (erro) {

        if (iniciou) {
            try{
                await transaction.rollback();
            }
            catch (erroRollback){
                console.log("Erro ao desfazer transação:", erroRollback);
            }
        }

        console.log(erro);

        res.status(500).json({
            erro: erro.message
        });
    }
});


// BUSCAR TODOS OS PEDIDOS
router.get("/pedidos", async (req, res) => {
    try {
        await poolConnect;

        // Buscar pedidos
        const resultadoPedidos = await pool.request().query(`
            SELECT
                id,
                valor_total,
                numero_mesa,
                status,
                hora,
                id_usuario
            FROM Pedidos
            ORDER BY id DESC
        `);
        const pedidos = resultadoPedidos.recordset;

        // Buscar produtos de cada pedido
        for (const pedido of pedidos) {

            const resultadoProdutos = await pool.request()
                .input("id_pedido", sql.Int, pedido.id)
                .query(`
                    SELECT
                        p.nome,
                        pp.quantidade,
                        pp.valor_unitario
                    FROM Produtos_Pedidos pp
                    INNER JOIN Produtos p
                        ON p.id = pp.id_produto
                    WHERE pp.id_pedido = @id_pedido
                `);

            pedido.produtos = resultadoProdutos.recordset;
        }

        res.json(pedidos);

    } catch (erro) {
        console.log(erro);

        res.status(500).json({
            erro: "Erro ao buscar pedidos"
        });
    }
});



module.exports = router;


// CADASTRAR USUÁRIO
router.post("/usuarios", async (req, res) => {
    
    //tentativa de cadastrar um usuário no banco de dados
    try {
        const { nome, cpf, cargo, email, senha } = req.body;

        if (!nome || !cpf || !cargo || !email || !senha) {
            return res.status(400).json({
                mensagem: "Preencha todos os campos!"
            });
        }

        // Inserir no banco
        await pool.request()
            .input("nome", sql.VarChar, nome)
            .input("cpf", sql.VarChar, cpf)
            .input("cargo", sql.VarChar, cargo)
            .input("email", sql.VarChar, email)
            .input("senha", sql.VarChar, senha)
            .query(`
                INSERT INTO usuarios (nome, cpf, cargo, email, senha)
                VALUES (@nome, @cpf, @cargo, @email, @senha)
            `);

        res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso!"
        });

    } catch (erro) {
        console.log(erro);

        res.status(500).json({
            mensagem: "Erro ao cadastrar usuário."
        });
    }

});