import jwt from "jsonwebtoken";

export default function auth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : authHeader;

  if (!token) {
    return res.status(401).json({ message: "Access denied" });
  }

  try {
    const secret = process.env.JWT_SECRET || "secretkey";
    const verified = jwt.verify(token, secret);
    req.user = verified;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}
