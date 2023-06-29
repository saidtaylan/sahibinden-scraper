import bc from "bcrypt";
import jwt from "jsonwebtoken";

export const hashPassword = async (password) => {
  try {
    const round = 10;
    return bc.hash(password, round);
  } catch (err) {
    console.error(err);
  }
};

export const comparePasswords = (password, hash) => {
  try {
    console.log("password, hash", password, hash);
    return bc.compare(password, hash);
  } catch (err) {
    console.error(err);
  }
};

export const signJWT = (data) => {
  const token = jwt.sign(data, "test", { expiresIn: "24h" });
  return token;
};

export const verifyJWT = (token) => {
  try {
    const payload = jwt.verify(token, "test");
    return payload;
  } catch (error) {
    console.error(error);
  }
};
