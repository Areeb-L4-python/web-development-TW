import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import movieRoutes from "./routes/movieRoutes.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Root route
app.get("/", (req, res) => {
  res.json({ message: "Backend server is running successfully" });
});

// Movie API routes
app.use("/api/movies", movieRoutes);

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
