const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        message: "Authorization token tidak ditemukan."
      });
    }

    const parts = authHeader.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1]) {
      return res.status(401).json({
        message: "Format token tidak valid."
      });
    }

    const decoded = jwt.verify(parts[1], process.env.JWT_SECRET);
    req.user = decoded;

    return next();
  } catch (error) {
    return res.status(401).json({
      message: "Token tidak valid atau telah kedaluwarsa."
    });
  }
};

module.exports = authMiddleware;
