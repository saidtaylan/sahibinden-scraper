import jwt from "jsonwebtoken";

export const authenticate = (req, res, next) => {
  const token = req.headers?.authorization?.split(" ")[1];
  if (!token) {
    next({ status: 401, message: "token is not valid" });
  }
  jwt.verify(token, "test", (error, user) => {
    if (error) {
      next({ status: 403, message: error.message });
    }
    req.user = user;
    next();
  });
};
