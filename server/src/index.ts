import express, { Application } from "express";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app: Application = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.json({ message: "welcome to the server" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
