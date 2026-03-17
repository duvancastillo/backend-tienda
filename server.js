const express = require("express");
const cors = require("cors");
const db = require("./db");
const multer = require("multer");
const path = require("path");
const { json } = require("stream/consumers");
const app = express();
const router = express.Router();
const fs = require("fs");
app.use(cors());
app.use(express.json());
app.use("/api/admin/", router)
app.use("/uploads", express.static("uploads"));
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

//usuario

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await db.query(
    "SELECT * FROM usuarios WHERE email = ?",
    [email]
  );

  if (rows.length === 0) {
    return res.status(400).json({ mensaje: "Usuario no encontrado" });
  }

  const usuario = rows[0];

  const passwordValido = await bcrypt.compare(password, usuario.password);

  if (!passwordValido) {
    return res.status(400).json({ mensaje: "Contraseña incorrecta" });
  }

  const token = jwt.sign(
    { id: usuario.id },
    "SECRETO_SUPER_PRO",
    { expiresIn: "1h" }
  );

  res.json({ token });
});

// configurar multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + " - " +file.originalname);
  }
});

const upload = multer({ storage });



//agregar agrergar prodcuo
router.post("/productos", upload.single("imagen"), async (req, res) => {
  const { nombre, precio, descripcion } = req.body;
  const imagen = req.file ? req.file.filename : null;

  await  db.query(
    "INSERT INTO productos (nombre, precio, descripcion, imagen) VALUES (?, ?, ?, ?)",
    [nombre, precio, descripcion, imagen]
  );
  res.json({ mensaje: "Producto guardado" });
});


// Obtener productos
router.get("/productos", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM productos");
  res.json(rows);
});



// Eliminar producto
router.delete("/productos/:id", async (req, res) => {
  const { id } = req.params;

  const [rows] = await db.query("SELECT imagen FROM productos WHERE id = ?", [id]);

  if (rows.length > 0 && rows[0].imagen) {
    const imagePath = path.join(__dirname, "../uploads", rows[0].imagen);
    fs.unlink(imagePath, () => {});
  }

  await db.query("DELETE FROM productos WHERE id = ?", [id]);

  res.json({ mensaje: "Producto eliminado" });
});

//actualizar
router.put("/productos/:id", upload.single("imagen"), async (req, res) => {
  const { id } = req.params;
  const { nombre, precio, descripcion } = req.body;

  let imagen = null;

  if (req.file) {
    imagen = req.file.filename;

    await db.query(
      "UPDATE productos SET nombre=?, precio=?, descripcion=?, imagen=? WHERE id=?",
      [nombre, precio, descripcion, imagen, id]
    );
  } else {
    await db.query(
      "UPDATE productos SET nombre=?, precio=?, descripcion=? WHERE id=?",
      [nombre, precio, descripcion, id]
    );
  }
  res.json({ mensaje: "Producto actualizado" });
});

app.listen(5000,"0.0.0.0", ()=> console.log("Servidor en puerto 5000")); 