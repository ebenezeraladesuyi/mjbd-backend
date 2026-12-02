import type { NextFunction, Request, Response } from "express";
/** Attaches req.admin if a valid JWT is present. */
export declare function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void>;
/** Only superAdmin can proceed. Use AFTER requireAuth. */
export declare function requireSuperAdmin(req: Request, _res: Response, next: NextFunction): void;
//# sourceMappingURL=auth.d.ts.map