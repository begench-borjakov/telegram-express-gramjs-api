export type ErrorCode =
    | 'VALIDATION_ERROR'
    | 'INVALID_PHONE'
    | 'NOT_AUTHORIZED'
    | 'USER_NOT_FOUND'
    | 'FLOOD_WAIT'
    | 'NETWORK_ERROR'
    | 'TELEGRAM_ERROR'
    | 'NOT_FOUND'
    | 'INTERNAL_ERROR'

export class AppError extends Error {
    public readonly code: ErrorCode
    public readonly status: number

    constructor(code: ErrorCode, status = 500) {
        super(code)
        this.name = 'AppError'
        this.code = code
        this.status = status
    }
}
