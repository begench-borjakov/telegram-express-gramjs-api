import type { Request, Response, NextFunction } from 'express'
import { messagesService } from '../services/messages.service'
import type {
    ValidatedSendToPhoneBody,
    ValidatedSendToUsernameBody,
} from '../types/messages.types'

export async function sendToPhone(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const { phone, message } = req.validatedBody as ValidatedSendToPhoneBody

        const result = await messagesService.sendToPhone({ phone, message })

        return res.status(200).json({
            success: true,
            sentTo: result.sentTo,
        })
    } catch (err) {
        return next(err)
    }
}

export async function sendToUsername(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const { username, message } =
            req.validatedBody as ValidatedSendToUsernameBody

        const result = await messagesService.sendToUsername({
            username,
            message,
        })

        return res.status(200).json({
            success: true,
            sentTo: result.sentTo,
        })
    } catch (err) {
        return next(err)
    }
}
