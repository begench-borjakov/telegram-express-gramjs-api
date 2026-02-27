import type { Request, Response, NextFunction } from 'express'
import { AppError } from '../utils/errors'
import type {
    SendToPhoneBody,
    SendToUsernameBody,
    ValidatedSendToPhoneBody,
    ValidatedSendToUsernameBody,
} from '../types/messages.types'

function isObjectRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function validateMessage(value: unknown): string {
    if (typeof value !== 'string') throw new AppError('VALIDATION_ERROR', 400)
    const message = value.trim()
    if (message.length === 0 || message.length > 4096) {
        throw new AppError('VALIDATION_ERROR', 400)
    }
    return message
}

function normalizePhone(rawPhone: string): string {
    const digits = rawPhone.trim().replace(/[^\d]/g, '')
    return `+${digits}`
}

function validatePhone(value: unknown): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
        throw new AppError('INVALID_PHONE', 400)
    }
    const normalized = normalizePhone(value)
    if (!/^\+\d{10,15}$/.test(normalized)) {
        throw new AppError('INVALID_PHONE', 400)
    }
    return normalized
}

function normalizeUsername(rawUsername: string): string {
    const trimmed = rawUsername.trim()
    return trimmed.startsWith('@') ? trimmed.slice(1) : trimmed
}

function validateUsername(value: unknown): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
        throw new AppError('VALIDATION_ERROR', 400)
    }

    const normalized = normalizeUsername(value)

    if (!/^[a-zA-Z0-9_]{5,32}$/.test(normalized)) {
        throw new AppError('VALIDATION_ERROR', 400)
    }

    return normalized
}

declare global {
    namespace Express {
        interface Request {
            validatedBody?:
                | ValidatedSendToPhoneBody
                | ValidatedSendToUsernameBody
        }
    }
}

export function validateSendToPhone(
    req: Request,
    _res: Response,
    next: NextFunction,
) {
    try {
        if (!isObjectRecord(req.body))
            throw new AppError('VALIDATION_ERROR', 400)

        const raw = req.body as SendToPhoneBody

        const phone = validatePhone(raw.phone)
        const message = validateMessage(raw.message)

        req.validatedBody = { phone, message }
        return next()
    } catch (err) {
        return next(err)
    }
}

export function validateSendToUsername(
    req: Request,
    _res: Response,
    next: NextFunction,
) {
    try {
        if (!isObjectRecord(req.body))
            throw new AppError('VALIDATION_ERROR', 400)

        const raw = req.body as SendToUsernameBody

        const username = validateUsername(raw.username)
        const message = validateMessage(raw.message)

        req.validatedBody = { username, message }
        return next()
    } catch (err) {
        return next(err)
    }
}
