const express = require("express");
const router = express.Router();

const penulisController = require("../controllers/penulisController");
const komikController = require("../controllers/komikController");
const genreController = require("../controllers/genreController");
const authMiddleware = require("../middleware/authMiddleware");

// Auth routes (public)
router.post("/register", penulisController.register);
router.post("/login", penulisController.login);

// Penulis CRUD routes (protected)
router.get("/penulis", authMiddleware, penulisController.getAll);
router.get("/penulis/:id", authMiddleware, penulisController.getById);
router.put("/penulis/:id", authMiddleware, penulisController.update);
router.delete("/penulis/:id", authMiddleware, penulisController.remove);

// Genre CRUD routes (protected)
router.get("/genre", authMiddleware, genreController.getAll);
router.get("/genre/:id", authMiddleware, genreController.getById);
router.post("/genre", authMiddleware, genreController.create);
router.put("/genre/:id", authMiddleware, genreController.update);
router.delete("/genre/:id", authMiddleware, genreController.remove);

// Komik CRUD routes (protected)
router.get("/komik", authMiddleware, komikController.getAll);
router.get("/komik/:id", authMiddleware, komikController.getById);
router.post("/komik", authMiddleware, komikController.create);
router.put("/komik/:id", authMiddleware, komikController.update);
router.delete("/komik/:id", authMiddleware, komikController.remove);

module.exports = router;
