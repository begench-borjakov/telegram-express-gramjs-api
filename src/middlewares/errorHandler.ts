import type { NextFunction, Request, Response } from 'express'
import { AppError } from '../utils/errors'

export function errorHandler(
    err: unknown,
    _req: Request,
    res: Response,
    next: NextFunction,
) {
    if (res.headersSent) return next(err)

    if (err instanceof AppError) {
        return res.status(err.status).json({
            success: false,
            error: err.code,
        })
    }

    console.error(err)
    return res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
    })
}
