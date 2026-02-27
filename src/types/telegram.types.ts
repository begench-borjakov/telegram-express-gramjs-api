export type PhoneNumber = string
export type TelegramUsername = string

export type SendToPhoneInput = {
    phone: PhoneNumber
    message: string
}

export type SendToUsernameInput = {
    username: TelegramUsername
    message: string
}
