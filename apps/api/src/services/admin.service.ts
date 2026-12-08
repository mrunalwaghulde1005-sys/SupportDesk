import * as userRepository from "../repositories/user.repository.js";

export function listUsers(role: "CUSTOMER" | "AGENT") {
  return userRepository.findUsersByRole(role);
}
