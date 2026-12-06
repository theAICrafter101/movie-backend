const pool = require("../db.js");

async function getMovies(req, res, next) {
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
}

async function getMovieById(req, res, next) {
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
}

async function addMovie(req, res, next) {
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

        res
            .status(201)
            .location(`/movies/${result.rows[0].id}`)
            .json(result.rows[0]);
    } catch (error) {
        next(error);
    }
}

async function replaceMovie(req, res, next) {
    try {
        const id = Number(req.params.id);
        const { title, director, year } = req.body;

        const result = await pool.query(
            `UPDATE movies
             SET title = $1,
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
}

async function updateMovie(req, res, next) {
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
}

async function deleteMovie(req, res, next) {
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
}

module.exports = {
    getMovies,
    getMovieById,
    addMovie,
    replaceMovie,
    updateMovie,
    deleteMovie
};