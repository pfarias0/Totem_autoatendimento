const sql = require("mssql/msnodesqlv8");

const config = {
    server: "TIT0628242W11-1",
    database: "Synthetix",

    driver: "ODBC Driver 17 for SQL Server",

    options: {
        instanceName: "SQLEXPRESS",
        trustedConnection: true,
        trustServerCertificate: true
    }
};

const pool = new sql.ConnectionPool(config);

const poolConnect = pool.connect();

poolConnect
    .then(() => console.log("Banco conectado com sucesso!"))  //mensagem que vem como res do db
    .catch(erro => console.log("Erro na conexão:", erro));

module.exports = {
    sql,
    pool,
    poolConnect
};