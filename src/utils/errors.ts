import type { NextFunction, Request, Response } from 'express'

export type ErrorCode =
    | 'VALIDATION_ERROR'
    | 'NOT_AUTHORIZED'
    | 'USER_NOT_FOUND'
    | 'FLOOD_WAIT'
    | 'NETWORK_ERROR'
    | 'TELEGRAM_ERROR'
    | 'NOT_FOUND'
    | 'INTERNAL_ERROR'

export class AppError extends Error {
    constructor(
        public code: ErrorCode,
        public status = 400,
    ) {
        super(code)
        this.name = 'AppError'
    }
}

export function errorHandler(
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction,
) {
    if (res.headersSent) return

    if (err instanceof AppError) {
        return res.status(err.status).json({ success: false, error: err.code })
    }

    console.error(err)
    return res.status(500).json({ success: false, error: 'INTERNAL_ERROR' })
}
