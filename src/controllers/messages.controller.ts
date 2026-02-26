import type { Request, Response, NextFunction } from 'express'
import { AppError } from '../utils/errors'

export async function sendMessage(
    _req: Request,
    _res: Response,
    next: NextFunction,
) {
    return next(new AppError('NOT_IMPLEMENTED', 501))
}
