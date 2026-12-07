const pool = require("../db");

async function findAll() {
    const result = await pool.query(`
        SELECT
            id,
            title,
            director,
            release_year AS year
        FROM movies
        ORDER BY id
    `);

    return result.rows;
}

async function findById(id) {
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

    return result.rows[0] || null;
}

async function create(movie) {
    const { title, director, year } = movie;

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

    return result.rows[0];
}

async function replace(id, movie) {
    const { title, director, year } = movie;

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

    return result.rows[0] || null;
}

async function update(id, updates) {
    const allowedFields = {
        title: "title",
        director: "director",
        year: "release_year"
    };

    const setClauses = [];
    const values = [];

    for (const key of Object.keys(updates)) {
        if (allowedFields[key]) {
            values.push(updates[key]);

            setClauses.push(
                `${allowedFields[key]} = $${values.length}`
            );
        }
    }

    if (setClauses.length === 0) {
        return null;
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

    return result.rows[0] || null;
}

async function remove(id) {
    const result = await pool.query(
        `DELETE FROM movies
         WHERE id = $1
         RETURNING id`,
        [id]
    );

    return result.rows.length > 0;
}

module.exports = {
    findAll,
    findById,
    create,
    replace,
    update,
    remove
};