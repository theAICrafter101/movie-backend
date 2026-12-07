const movieModel = require("../models/movieModel");

async function getMovies(req, res, next) {
    try {
        const movies = await movieModel.findAll();

        res.json(movies);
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

        const movie = await movieModel.findById(id);

        if (!movie) {
            return res.status(404).json({
                error: "Movie not found"
            });
        }

        res.json(movie);
    } catch (error) {
        next(error);
    }
}

async function addMovie(req, res, next) {
    try {
        const movie = await movieModel.create(req.body);

        res
            .status(201)
            .location(`/movies/${movie.id}`)
            .json(movie);
    } catch (error) {
        next(error);
    }
}

async function replaceMovie(req, res, next) {
    try {
        const id = Number(req.params.id);

        const movie = await movieModel.replace(
            id,
            req.body
        );

        if (!movie) {
            return res.status(404).json({
                error: "Movie not found"
            });
        }

        res.json(movie);
    } catch (error) {
        next(error);
    }
}

async function updateMovie(req, res, next) {
    try {
        const id = Number(req.params.id);

        const movie = await movieModel.update(
            id,
            req.body
        );

        if (!movie) {
            return res.status(404).json({
                error: "Movie not found"
            });
        }

        res.json(movie);
    } catch (error) {
        next(error);
    }
}

async function deleteMovie(req, res, next) {
    try {
        const id = Number(req.params.id);

        const deleted = await movieModel.remove(id);

        if (!deleted) {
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