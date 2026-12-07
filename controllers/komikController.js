const db = require("../models");

const Komik = db.Komik;
const Penulis = db.Penulis;
const Genre = db.Genre;

const komikInclude = [
  {
    model: Penulis,
    as: "penulis",
    attributes: ["id", "nama", "email"]
  },
  {
    model: Genre,
    as: "genre",
    through: { attributes: [] }
  }
];

function parseGenreIds(raw) {
  if (raw === undefined || raw === null || raw === "") {
    return null;
  }

  let parsed = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed.startsWith("[")) {
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        return null;
      }
    } else {
      parsed = trimmed.split(",").map((item) => item.trim());
    }
  }

  const list = Array.isArray(parsed) ? parsed : [parsed];
  return list
    .map((id) => Number(id))
    .filter((id) => Number.isInteger(id) && id > 0);
}

async function getAll(req, res) {
  try {
    const komik = await Komik.findAll({
      include: komikInclude,
      order: [["id", "ASC"]]
    });

    return res.status(200).json(komik);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function getById(req, res) {
  try {
    const { id } = req.params;

    const komik = await Komik.findByPk(id, {
      include: komikInclude
    });

    if (!komik) {
      return res.status(404).json({
        message: "Komik tidak ditemukan."
      });
    }

    return res.status(200).json(komik);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function create(req, res) {
  try {
    const { judul, sinopsis, tahun_terbit, penulis_id, genre_ids } =
      req.body || {};

    if (!judul || !sinopsis || !tahun_terbit || !penulis_id) {
      return res.status(400).json({
        message: "Judul, sinopsis, tahun_terbit, dan penulis_id wajib diisi."
      });
    }

    const parsedYear = Number(tahun_terbit);
    const parsedPenulisId = Number(penulis_id);
    if (!Number.isInteger(parsedYear) || !Number.isInteger(parsedPenulisId)) {
      return res.status(400).json({
        message: "tahun_terbit dan penulis_id harus berupa angka."
      });
    }

    const penulis = await Penulis.findByPk(parsedPenulisId);
    if (!penulis) {
      return res.status(404).json({
        message: "Penulis tidak ditemukan."
      });
    }

    const komik = await Komik.create({
      judul,
      sinopsis,
      tahun_terbit: parsedYear,
      penulis_id: parsedPenulisId
    });

    const parsedGenres = parseGenreIds(genre_ids);
    if (parsedGenres && parsedGenres.length > 0) {
      const genres = await Genre.findAll({
        where: { id: parsedGenres }
      });
      await komik.setGenre(genres);
    }

    const result = await Komik.findByPk(komik.id, {
      include: komikInclude
    });

    return res.status(201).json({
      message: "Komik berhasil ditambahkan.",
      data: result
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function update(req, res) {
  try {
    const { id } = req.params;
    const { judul, sinopsis, tahun_terbit, penulis_id, genre_ids } =
      req.body || {};

    const komik = await Komik.findByPk(id);
    if (!komik) {
      return res.status(404).json({
        message: "Komik tidak ditemukan."
      });
    }

    let nextPenulisId = komik.penulis_id;
    if (penulis_id !== undefined) {
      const parsedPenulisId = Number(penulis_id);
      if (!Number.isInteger(parsedPenulisId)) {
        return res.status(400).json({
          message: "penulis_id harus berupa angka."
        });
      }
      const penulis = await Penulis.findByPk(parsedPenulisId);
      if (!penulis) {
        return res.status(404).json({
          message: "Penulis tidak ditemukan."
        });
      }
      nextPenulisId = parsedPenulisId;
    }

    let nextYear = komik.tahun_terbit;
    if (tahun_terbit !== undefined) {
      const parsedYear = Number(tahun_terbit);
      if (!Number.isInteger(parsedYear)) {
        return res.status(400).json({
          message: "tahun_terbit harus berupa angka."
        });
      }
      nextYear = parsedYear;
    }

    await komik.update({
      judul: judul !== undefined ? judul : komik.judul,
      sinopsis: sinopsis !== undefined ? sinopsis : komik.sinopsis,
      tahun_terbit: nextYear,
      penulis_id: nextPenulisId
    });

    if (genre_ids !== undefined) {
      const parsedGenres = parseGenreIds(genre_ids) || [];
      const genres = await Genre.findAll({
        where: { id: parsedGenres }
      });
      await komik.setGenre(genres);
    }

    const result = await Komik.findByPk(komik.id, {
      include: komikInclude
    });

    return res.status(200).json({
      message: "Komik berhasil diperbarui.",
      data: result
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function remove(req, res) {
  try {
    const { id } = req.params;

    const komik = await Komik.findByPk(id);
    if (!komik) {
      return res.status(404).json({
        message: "Komik tidak ditemukan."
      });
    }

    await komik.destroy();

    return res.status(200).json({
      message: "Komik berhasil dihapus."
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};
