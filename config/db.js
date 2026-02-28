const mysql = require('mysql2');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'root', // Ton mot de passe
    database: 'projet_examen',
    waitForConnections: true,
    connectionLimit: 10
});

module.exports = pool.promise();