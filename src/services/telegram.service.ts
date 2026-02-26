export class TelegramService {
    async init(): Promise<void> {}

    async isAuthorized(): Promise<boolean> {
        return false
    }
}

export const telegramService = new TelegramService()
