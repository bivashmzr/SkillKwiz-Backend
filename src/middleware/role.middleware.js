export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    console.log(
      "AUTH CHECK -> req.user:",
      req.user,
      "| allowedRoles:",
      allowedRoles,
    );

    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied: insufficient permissions for this role.",
      });
    }
    next();
  };
}
