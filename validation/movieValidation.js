const Joi = require("joi");

const currentYear = new Date().getFullYear();

const movieCreateSchema = Joi.object({
    title: Joi.string()
        .trim()
        .min(1)
        .max(255)
        .required(),

    director: Joi.string()
        .trim()
        .min(1)
        .max(255)
        .required(),

    year: Joi.number()
        .integer()
        .min(1888)
        .max(currentYear + 5)
        .required()
}).unknown(false);

const movieUpdateSchema = Joi.object({
    title: Joi.string()
        .trim()
        .min(1)
        .max(255),

    director: Joi.string()
        .trim()
        .min(1)
        .max(255),

    year: Joi.number()
        .integer()
        .min(1888)
        .max(currentYear + 5)
})
.min(1)
.unknown(false);

module.exports = {
    movieCreateSchema,
    movieUpdateSchema
};