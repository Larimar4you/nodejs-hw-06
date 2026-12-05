import { unlink } from "node:fs/promises";
import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";

export const validateBody =
  (schema: ZodType, allowFileOnly = false) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      if (req.file) {
        await unlink(req.file.path).catch(() => undefined);
      }

      return res.status(400).json({
        error: "Validation failed",
        details: result.error.flatten(),
      });
    }

    if (
      allowFileOnly &&
      Object.keys(result.data as Record<string, unknown>).length === 0 &&
      !req.file
    ) {
      return res.status(400).json({
        error: "At least one field or an image is required",
      });
    }

    req.body = result.data;
    next();
  };

export const validateParams =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: result.error.flatten(),
      });
    }

    next();
  };

export const validateQuery =
  (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: result.error.flatten(),
      });
    }

    next();
  };
