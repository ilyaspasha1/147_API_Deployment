const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../models");

const Penulis = db.Penulis;
const Komik = db.Komik;
const { Op } = db.Sequelize;

const penulisSafeAttributes = ["id", "nama", "email", "createdAt", "updatedAt"];

async function register(req, res) {
  try {
    const { nama, email, password } = req.body || {};

    if (!nama || !email || !password) {
      return res.status(400).json({
        message: "Nama, email, dan password wajib diisi."
      });
    }

    const existingPenulis = await Penulis.findOne({
      where: { email }
    });

    if (existingPenulis) {
      return res.status(409).json({
        message: "Email sudah terdaftar."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const penulis = await Penulis.create({
      nama,
      email,
      password: hashedPassword
    });

    return res.status(201).json({
      message: "Registrasi berhasil.",
      data: {
        id: penulis.id,
        nama: penulis.nama,
        email: penulis.email
      }
    });
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        message: error.errors.map((e) => e.message).join(", ")
      });
    }
    return res.status(500).json({
      message: error.message
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        message: "Email dan password wajib diisi."
      });
    }

    const penulis = await Penulis.findOne({
      where: { email }
    });

    if (!penulis) {
      return res.status(401).json({
        message: "Email atau password salah."
      });
    }

    const validPassword = await bcrypt.compare(password, penulis.password);

    if (!validPassword) {
      return res.status(401).json({
        message: "Email atau password salah."
      });
    }

    const token = jwt.sign(
      {
        id: penulis.id,
        nama: penulis.nama,
        email: penulis.email
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES || "1d"
      }
    );

    return res.status(200).json({
      message: "Login berhasil.",
      token
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function getAll(req, res) {
  try {
    const penulis = await Penulis.findAll({
      attributes: penulisSafeAttributes,
      include: [
        {
          model: Komik,
          as: "komik",
          attributes: ["id", "judul", "tahun_terbit"]
        }
      ],
      order: [["id", "ASC"]]
    });

    return res.status(200).json(penulis);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function getById(req, res) {
  try {
    const { id } = req.params;

    const penulis = await Penulis.findByPk(id, {
      attributes: penulisSafeAttributes,
      include: [
        {
          model: Komik,
          as: "komik",
          attributes: ["id", "judul", "sinopsis", "tahun_terbit"]
        }
      ]
    });

    if (!penulis) {
      return res.status(404).json({
        message: "Penulis tidak ditemukan."
      });
    }

    return res.status(200).json(penulis);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function update(req, res) {
  try {
    const { id } = req.params;
    const { nama, email, password } = req.body || {};

    const penulis = await Penulis.findByPk(id);

    if (!penulis) {
      return res.status(404).json({
        message: "Penulis tidak ditemukan."
      });
    }

    if (email && email !== penulis.email) {
      const duplicate = await Penulis.findOne({
        where: {
          email,
          id: { [Op.ne]: id }
        }
      });

      if (duplicate) {
        return res.status(409).json({
          message: "Email sudah terdaftar."
        });
      }
    }

    const updateData = {
      nama: nama !== undefined ? nama : penulis.nama,
      email: email !== undefined ? email : penulis.email
    };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    await penulis.update(updateData);

    return res.status(200).json({
      message: "Penulis berhasil diperbarui.",
      data: {
        id: penulis.id,
        nama: penulis.nama,
        email: penulis.email
      }
    });
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        message: error.errors.map((e) => e.message).join(", ")
      });
    }
    return res.status(500).json({
      message: error.message
    });
  }
}

async function remove(req, res) {
  try {
    const { id } = req.params;

    const penulis = await Penulis.findByPk(id);

    if (!penulis) {
      return res.status(404).json({
        message: "Penulis tidak ditemukan."
      });
    }

    const komik = await penulis.getKomik();

    if (komik.length > 0) {
      return res.status(400).json({
        message: "Penulis masih memiliki komik dan tidak dapat dihapus."
      });
    }

    await penulis.destroy();

    return res.status(200).json({
      message: "Penulis berhasil dihapus."
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

module.exports = {
  register,
  login,
  getAll,
  getById,
  update,
  remove
};
