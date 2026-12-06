require("dotenv").config();

const movieRouter = require("./routes/movies");
const express = require("express");
const morgan = require("morgan");
const pool = require("./db.js");

const app = express();

app.use(express.json());
app.use(morgan("dev"));
app.use("/movies", movieRouter);

app.get("/health/database", async (req, res, next) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS database_time"
        );

        res.json({
            status: "ok",
            databaseTime: result.rows[0].database_time
        });
    } catch (error) {
        next(error);
    }
});

app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        error: "Internal Server Error"
    });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});