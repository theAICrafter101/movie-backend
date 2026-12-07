const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");
const jwt = require("jsonwebtoken");

async function register(req, res, next) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Email and password are required"
            });
        }

        const existingUser =
            await userModel.findByEmail(email);

        if (existingUser) {
            return res.status(409).json({
                error: "User already exists"
            });
        }

        const passwordHash =
            await bcrypt.hash(password, 10);

        const user =
            await userModel.createUser({
                email,
                passwordHash
            });

        res.status(201).json(user);
    } catch (error) {
        next(error);
    }
}

async function login(req, res, next) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Email and password are required"
            });
        }

        const user =
            await userModel.findByEmail(email);

        if (!user) {
            return res.status(401).json({
                error: "Invalid credentials"
            });
        }

        const passwordMatches =
            await bcrypt.compare(
                password,
                user.password_hash
            );

        if (!passwordMatches) {
            return res.status(401).json({
                error: "Invalid credentials"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn:
                    process.env.JWT_EXPIRES_IN
            }
        );

        res.json({
            token
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    register,
    login
};