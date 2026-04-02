import type { Request, Response, NextFunction } from "express";

export function requiresAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.employeeId) {
    res.status(401).json({ error: "No autenticado" });
    return;
  }
  next();
}

export function requiresRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.employeeId) {
      res.status(401).json({ error: "No autenticado" });
      return;
    }
    if (!roles.includes(req.session.classification ?? "")) {
      res.status(403).json({ error: "No autorizado para esta operación" });
      return;
    }
    next();
  };
}
