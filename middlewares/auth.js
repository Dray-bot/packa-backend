import { clerkClient } from "@clerk/express";
import { verifyToken } from "@clerk/backend";

export const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const token = authHeader.split(" ")[1];

    const payload = await verifyToken(
      token,
      {
        secretKey: process.env.CLERK_SECRET_KEY,
      }
    );

    req.userId = payload.sub;

    next();
  } catch (error) {
    console.log(error);

    return res.status(401).json({
      message: "Invalid token",
    });
  }
};