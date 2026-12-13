const express = require("express");
const router = express.Router();

const { sql, pool, poolConnect } = require("../database");

router.post("/login", async (req, res) => {

    const { login, senha } = req.body;

    try {
        await poolConnect;
  
        const resultado = await pool.request()
            .input("email", sql.VarChar, login)
            .query(`
                SELECT * FROM usuarios
                WHERE email = @email
            `);

        if (resultado.recordset.length === 0) {
            return res.status(401).json({
                mensagem: "Usuário não encontrado"
            });
        }

        // A verificação da senha com bcrypt entrará aqui.

    } catch (erro) {
        console.log(erro);

        res.status(500).json({
            mensagem: "Erro interno do servidor"
        });
    }

});

module.exports = router;