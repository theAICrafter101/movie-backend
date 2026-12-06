require("dotenv").config();

const express = require("express");
const morgan = require("morgan");
const pool = require("./db.js");

const app = express();

app.use(express.json());
app.use(morgan("dev"));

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

app.get("/movies", async (req, res, next) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                title,
                director,
                release_year AS year
            FROM movies
            ORDER BY id
        `);

        res.json(result.rows);
    } catch (error) {
        next(error);
    }
});

app.get("/movies/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                error: "Invalid movie id"
            });
        }

        const result = await pool.query(
            `SELECT
                id,
                title,
                director,
                release_year AS year
             FROM movies
             WHERE id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Movie not found"
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        next(error);
    }
});

app.post("/movies", async (req, res, next) => {
    try {
        const { title, director, year } = req.body;

        const result = await pool.query(
            `INSERT INTO movies
            (title, director, release_year)
            VALUES ($1, $2, $3)
            RETURNING
                id,
                title,
                director,
                release_year AS year`,
            [title, director, year]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        next(error);
    }
});

app.put("/movies/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        const { title, director, year } = req.body;

        const result = await pool.query(
            `UPDATE movies
             SET
                title = $1,
                director = $2,
                release_year = $3
             WHERE id = $4
             RETURNING
                id,
                title,
                director,
                release_year AS year`,
            [title, director, year, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Movie not found"
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        next(error);
    }
});

app.patch("/movies/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        const allowedFields = {
            title: "title",
            director: "director",
            year: "release_year"
        };

        const setClauses = [];
        const values = [];

        for (const key of Object.keys(req.body)) {
            if (allowedFields[key]) {
                values.push(req.body[key]);

                setClauses.push(
                    `${allowedFields[key]} = $${values.length}`
                );
            }
        }

        if (setClauses.length === 0) {
            return res.status(400).json({
                error: "No valid fields supplied"
            });
        }

        values.push(id);

        const result = await pool.query(
            `UPDATE movies
             SET ${setClauses.join(", ")}
             WHERE id = $${values.length}
             RETURNING
                id,
                title,
                director,
                release_year AS year`,
            values
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Movie not found"
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        next(error);
    }
});

app.delete("/movies/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        const result = await pool.query(
            `DELETE FROM movies
             WHERE id = $1
             RETURNING id`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Movie not found"
            });
        }

        res.status(204).send();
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