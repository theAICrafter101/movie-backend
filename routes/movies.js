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

const authorizeRole =
    require("../middleware/authorizeRole");
    
const authenticate =
	require("../middleware/authenticate");

router.get("/", getMovies);

router.get("/:id", validateMovieId, getMovieById);

router.post(
    "/",
    authenticate,
    validateMovie(movieCreateSchema),
    addMovie
);

router.put(
    "/:id",
    authenticate,
    validateMovieId,
    validateMovie(movieCreateSchema),
    replaceMovie
);

router.patch(
    "/:id",
    authenticate,
    validateMovieId,
    validateMovie(movieUpdateSchema),
    updateMovie
);

router.delete(
    "/:id",
    authenticate,
    authorizeRole("admin"),
    validateMovieId,
    deleteMovie
);

module.exports = router;
