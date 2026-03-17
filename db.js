const mysql = require("mysql2/promise");

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "salome1442",
  database: "tienda_artesanal"
});



module.exports = db;