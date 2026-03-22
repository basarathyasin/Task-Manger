export const buildProjectQuery = (user) => {
  if (user.role === "admin") {
    return {};
  }

  if (user.role === "manager") {
    return { manager: user._id };
  }

  return { members: user._id };
};
