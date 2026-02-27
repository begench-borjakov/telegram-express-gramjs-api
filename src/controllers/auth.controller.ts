import type { Request, Response, NextFunction } from 'express'
import { telegramService } from '../services/telegram.service'

export async function getAuthStatus(
    _req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const authorized = await telegramService.isAuthorized()
        return res.json({ authorized })
    } catch (err) {
        return next(err)
    }
}
