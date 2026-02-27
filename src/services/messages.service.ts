import { AppError } from '../utils/errors'
import { telegramService } from './telegram.service'
import { SendToPhoneInput, SendToUsernameInput } from '../types/telegram.types'

export class MessagesService {
    async sendToPhone(input: SendToPhoneInput): Promise<{ sentTo: string }> {
        const authorized = await telegramService.isAuthorized()
        if (!authorized) {
            throw new AppError('NOT_AUTHORIZED', 401)
        }

        const user = await telegramService.importUserByPhone(input.phone)

        if (!user) {
            throw new AppError('USER_NOT_FOUND', 404)
        }

        await telegramService.sendMessage(user, input.message)

        return { sentTo: input.phone }
    }

    async sendToUsername(
        input: SendToUsernameInput,
    ): Promise<{ sentTo: string }> {
        const authorized = await telegramService.isAuthorized()
        if (!authorized) {
            throw new AppError('NOT_AUTHORIZED', 401)
        }

        const entity = await telegramService.getEntityByUsername(input.username)

        await telegramService.sendMessage(entity, input.message)

        return { sentTo: input.username }
    }
}

export const messagesService = new MessagesService()
