import type { Request, Response, NextFunction } from "express";
import users from "../models/user_schema.js";
import asyncWrapper from "../middlewares/async_wrapper.js";
import AppError from "../utils/app_error.js";
import * as httpStatus from "../utils/https_status.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

interface CreateUserDTO {
  name: string;
  email: string;
  password: string;
}

interface LoginDTO {
  email: string;
  password: string;
}

const register = asyncWrapper(
  async (
    req: Request<{}, {}, CreateUserDTO>,
    res: Response,
    next: NextFunction
  ) => {
    const { name, email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const oldUser = await users.findOne({
      email: normalizedEmail,
    });

    if (oldUser) {
      return next(
        new AppError(
          "User already exists!",
          409,
          httpStatus.FAIL
        )
      );
    }

    const hashingPassword = await bcrypt.hash(password, 10);

    const newUser = await users.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashingPassword,
    });

    const secretKey = process.env.JWT_SECRET_KEY;

    if (!secretKey) {
      throw new Error("JWT_SECRET_KEY is required");
    }

    const token = jwt.sign(
      {
        id: String(newUser._id),
        email: newUser.email,
      },
      secretKey,
      {
        expiresIn: "1d",
      }
    );

    res.status(201).json({
      status: httpStatus.SUCCESS,
      data: {
        token,
        user: {
          id: String(newUser._id),
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      },
    });
  }
);

const login = asyncWrapper(
  async (
    req: Request<{}, {}, LoginDTO>,
    res: Response,
    next: NextFunction
  ) => {
    const { email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const user = await users.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return next(
        new AppError(
          "Invalid email or password",
          401,
          httpStatus.FAIL
        )
      );
    }

    const matchingPassword = await bcrypt.compare(
      password,
      user.password
    );

    if (!matchingPassword) {
      return next(
        new AppError(
          "Invalid email or password",
          401,
          httpStatus.FAIL
        )
      );
    }

    const secretKey = process.env.JWT_SECRET_KEY;

    if (!secretKey) {
      throw new Error("JWT_SECRET_KEY is required");
    }

    const token = jwt.sign(
      {
        id: String(user._id),
        email: user.email,
      },
      secretKey,
      {
        expiresIn: "1d",
      }
    );

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: {
        token,
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  }
);

export {
  register,
  login,
};