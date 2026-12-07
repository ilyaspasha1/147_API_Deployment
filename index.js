require("dotenv").config();
const express = require("express");
const connectDatabase = require("./config/db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.status(200).json({
    message: "147_API_Deployment API is running",
    endpoints: {
      auth: ["/api/register", "/api/login"],
      penulis: "/api/penulis",
      genre: "/api/genre",
      komik: "/api/komik"
    }
  });
});

app.use("/api", require("./routes/api"));

async function startServer() {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
