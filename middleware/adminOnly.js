export const adminOnly = (req, res, next) => {
  const adminId = process.env.ADMIN_CLERK_ID;

  const clerkId = req.headers["x-clerk-id"];

  if (!clerkId) {
    return res.status(401).json({ message: "No clerk ID" });
  }

  if (clerkId !== adminId) {
    return res.status(403).json({ message: "Not authorized" });
  }

  next();
};