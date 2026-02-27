import type { Request, Response, NextFunction } from 'express'
import { AppError } from '../utils/errors'

export type SendMessageBody = {
    phone?: unknown
    username?: unknown
    message?: unknown
}

export type ValidatedSendMessageBody = {
    phone?: string
    username?: string
    message: string
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0
}

export function isValidMessage(value: unknown): value is string {
    if (typeof value !== 'string') return false
    const message = value.trim()
    return message.length > 0 && message.length <= 4096
}

export function normalizePhone(rawPhone: string): string {
    const trimmed = rawPhone.trim()
    const digits = trimmed.replace(/[^\d]/g, '')
    return `+${digits}`
}

export function isValidPhone(phone: unknown): phone is string {
    if (!isNonEmptyString(phone)) return false
    const normalizedPhone = normalizePhone(phone)
    return /^\+\d{10,15}$/.test(normalizedPhone)
}

export function normalizeUsername(rawUsername: string): string {
    const trimmed = rawUsername.trim()
    return trimmed.startsWith('@') ? trimmed.slice(1) : trimmed
}

export function isValidUsername(username: unknown): username is string {
    if (!isNonEmptyString(username)) return false
    const normalized = normalizeUsername(username)
    return /^[a-zA-Z0-9_]{5,32}$/.test(normalized)
}

declare global {
    namespace Express {
        interface Request {
            validatedBody?: ValidatedSendMessageBody
        }
    }
}

export function validateSendMessageMiddleware(
    req: Request,
    _res: Response,
    next: NextFunction,
) {
    try {
        const body = req.body

        if (!isObjectRecord(body)) {
            throw new AppError('VALIDATION_ERROR', 400)
        }

        const raw = body as SendMessageBody

        const phoneProvided = isNonEmptyString(raw.phone)
        const usernameProvided = isNonEmptyString(raw.username)

        if (phoneProvided === usernameProvided) {
            throw new AppError('VALIDATION_ERROR', 400)
        }

        if (!isValidMessage(raw.message)) {
            throw new AppError('VALIDATION_ERROR', 400)
        }

        let phone: string | undefined
        let username: string | undefined

        if (phoneProvided) {
            if (!isValidPhone(raw.phone)) {
                throw new AppError('INVALID_PHONE', 400)
            }
            phone = normalizePhone(raw.phone)
        }

        if (usernameProvided) {
            if (!isValidUsername(raw.username)) {
                throw new AppError('VALIDATION_ERROR', 400)
            }
            username = normalizeUsername(raw.username)
        }

        req.validatedBody = {
            message: (raw.message as string).trim(),
            ...(phone ? { phone } : {}),
            ...(username ? { username } : {}),
        }

        return next()
    } catch (err) {
        return next(err)
    }
}
