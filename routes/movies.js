const express = require("express");

const {
    getMovies,
    getMovieById,
    addMovie,
    replaceMovie,
    updateMovie,
    deleteMovie
} = require("../controllers/movieController");

const validateMovieId =
    require("../middleware/validateMovieId");

const router = express.Router();

const validateMovie =
    require("../middleware/validateMovie");

const {
    movieCreateSchema,
    movieUpdateSchema
} = require("../validation/movieValidation");

router.get("/", getMovies);

router.get("/:id", validateMovieId, getMovieById);

router.post(
    "/",
    validateMovie(movieCreateSchema),
    addMovie
);

router.put(
    "/:id",
    validateMovieId,
    replaceMovie
);

router.patch(
    "/:id",
    validateMovieId,
    validateMovie(movieUpdateSchema),
    updateMovie
);

router.delete("/:id", validateMovieId, deleteMovie);

module.exports = router;