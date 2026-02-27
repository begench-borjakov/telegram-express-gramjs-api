export type SendToPhoneBody = {
    phone?: unknown
    message?: unknown
}

export type SendToUsernameBody = {
    username?: unknown
    message?: unknown
}

export type ValidatedSendToPhoneBody = {
    phone: string
    message: string
}

export type ValidatedSendToUsernameBody = {
    username: string
    message: string
}
