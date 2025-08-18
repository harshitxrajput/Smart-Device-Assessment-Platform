import jwt from "jsonwebtoken";

export const generateTestToken = (userId = "68a227c4a7e701ca0e482471") => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET_KEY || "myjwtsecret", {
    expiresIn: "1h",
  });
  return token;
};
