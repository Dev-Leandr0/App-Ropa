import Joi from "joi";

export const registerSchema = Joi.object({
  dni: Joi.string().pattern(/^\d{7,8}$/).required(),
  firstName: Joi.string().trim().min(2).max(50).required(),
  lastName: Joi.string().trim().min(2).max(50).required(),
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(6).max(100).required(),
  phone: Joi.string().trim().min(6).max(20).optional(),
});

export const loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(6).max(100).required(),
});

export const refreshSchema = Joi.object({}).max(0).unknown(false);

export const logoutSchema = Joi.object({}).max(0).unknown(false);
