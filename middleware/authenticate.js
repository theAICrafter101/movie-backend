const jwt = require("jsonwebtoken");

function authenticate(req, res, next) {
    const authorization =
        req.headers.authorization;

    if (!authorization) {
        return res.status(401).json({
            error: "Authentication required"
        });
    }

    if (!authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            error: "Invalid token"
        });
    }

    const token =
        authorization.substring(7);

    try {
        const user = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = user;

        next();
    } catch (error) {
        return res.status(401).json({
            error: "Invalid or expired token"
        });
    }
}

module.exports = authenticate;