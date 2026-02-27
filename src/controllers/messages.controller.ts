import type { Request, Response, NextFunction } from 'express'
import { telegramService } from '../services/telegram.service'
import { AppError } from '../utils/errors'

export async function sendMessage(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const validatedBody = req.validatedBody

        // На случай, если забыли подключить middleware в routes
        if (!validatedBody) {
            throw new AppError('VALIDATION_ERROR', 400)
        }

        const { message, phone, username } = validatedBody

        // phone branch
        if (phone) {
            await telegramService.sendToPhone({ phone, message })
            return res.json({ success: true, sentTo: phone })
        }

        // username branch
        if (username) {
            await telegramService.sendToUsername({ username, message })
            return res.json({ success: true, sentTo: `@${username}` })
        }

        // Теоретически не должно случиться, но пусть будет защита
        throw new AppError('VALIDATION_ERROR', 400)
    } catch (err) {
        return next(err)
    }
}
