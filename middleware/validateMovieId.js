function validateMovieId(req, res, next) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid movie id"
        });
    }

    res.locals.movieId = id;

    next();
}

module.exports = validateMovieId;