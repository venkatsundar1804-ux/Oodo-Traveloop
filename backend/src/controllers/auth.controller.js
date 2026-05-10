import { StatusCodes } from "http-status-codes";
import { getCurrentUser, loginUser, registerUser } from "../services/auth.service.js";

export const register = async (req, res) => {
  const result = await registerUser(req.body);
  res.status(StatusCodes.CREATED).json(result);
};

export const login = async (req, res) => {
  const result = await loginUser(req.body);
  res.status(StatusCodes.OK).json(result);
};

export const me = async (req, res) => {
  const user = await getCurrentUser(req.user.sub);
  res.status(StatusCodes.OK).json(user);
};

