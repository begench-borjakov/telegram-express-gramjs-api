import fsp from 'node:fs/promises'
import path from 'node:path'
import bigInt from 'big-integer'
import readline from 'node:readline'
import { TelegramClient, Api } from 'telegram'
import { StringSession } from 'telegram/sessions'
import { AppError } from '../utils/errors'
import { PhoneNumber, TelegramUsername } from '../types/telegram.types'
import type { EntityLike } from 'telegram/define'

const SESSION_FILE_PATH = path.join(process.cwd(), 'session.txt')

// Type guard: проверяем, что ошибка похожа на fs-ошибку Node.js и у неё есть поле code (например ENOENT).
function hasFsErrorCode(err: unknown): err is NodeJS.ErrnoException {
    return err instanceof Error && 'code' in err
}

function createAsker() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    })
    const ask = (question: string): Promise<string> =>
        new Promise((resolve) =>
            rl.question(question, (answer) => resolve(answer.trim())),
        )
    const close = () => rl.close()
    return { ask, close }
}

export class TelegramService {
    private client: TelegramClient | null = null

    async init(): Promise<void> {
        const apiIdRaw = process.env.TG_API_ID
        const apiHash = process.env.TG_API_HASH

        if (!apiIdRaw || !apiHash)
            throw new Error('TG_API_ID and TG_API_HASH are required')

        const apiId = Number(apiIdRaw)
        if (!Number.isFinite(apiId))
            throw new Error('TG_API_ID must be a number')

        let sessionFromFile = ''
        try {
            sessionFromFile = (
                await fsp.readFile(SESSION_FILE_PATH, 'utf8')
            ).trim()
        } catch (err: unknown) {
            if (hasFsErrorCode(err) && err.code === 'ENOENT')
                sessionFromFile = ''
            else throw err
        }

        const session = new StringSession(sessionFromFile)
        const client = new TelegramClient(session, apiId, apiHash, {
            connectionRetries: 5,
        })

        await client.connect()

        const alreadyAuthorized = await client.isUserAuthorized()
        if (alreadyAuthorized) {
            this.client = client
            return
        }

        const { ask, close } = createAsker()
        try {
            const phoneNumber = await ask(
                'Enter phone number (E.164, e.g. +79990001122): ',
            )

            await client.start({
                phoneNumber: async () => phoneNumber,
                phoneCode: async () =>
                    await ask('Enter the code from Telegram: '),
                password: async () =>
                    await ask('Enter 2FA password (if enabled): '),
                onError: (err) => console.error('Telegram start error:', err),
            })

            this.client = client

            const savedSession = String(client.session.save())
            await fsp.writeFile(SESSION_FILE_PATH, savedSession, 'utf8')
        } finally {
            close()
        }
    }

    async isAuthorized(): Promise<boolean> {
        if (!this.client) return false
        try {
            return await this.client.isUserAuthorized()
        } catch {
            return false
        }
    }

    private async getAuthorizedClient(): Promise<TelegramClient> {
        if (!this.client) throw new AppError('NOT_AUTHORIZED', 401)

        const isAuthorized = await this.client.isUserAuthorized()
        if (!isAuthorized) throw new AppError('NOT_AUTHORIZED', 401)

        return this.client
    }

    async importUserByPhone(phone: PhoneNumber): Promise<EntityLike | null> {
        const client = await this.getAuthorizedClient()

        try {
            const res = await client.invoke(
                new Api.contacts.ImportContacts({
                    contacts: [
                        new Api.InputPhoneContact({
                            clientId: bigInt(Date.now()),
                            phone,
                            firstName: 'API',
                            lastName: 'Contact',
                        }),
                    ],
                }),
            )

            const imported = res as Api.contacts.ImportedContacts
            const targetUser = imported.users.find(
                (userEntity) => userEntity instanceof Api.User,
            )

            return targetUser ?? null
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err)

            if (msg.includes('FLOOD_WAIT'))
                throw new AppError('FLOOD_WAIT', 429)

            if (
                msg.toLowerCase().includes('timeout') ||
                msg.includes('ECONNRESET') ||
                msg.includes('ETIMEDOUT') ||
                msg.includes('ENOTFOUND')
            ) {
                throw new AppError('NETWORK_ERROR', 503)
            }

            throw new AppError('TELEGRAM_ERROR', 502)
        }
    }

    async getEntityByUsername(username: TelegramUsername): Promise<EntityLike> {
        const client = await this.getAuthorizedClient()

        try {
            return await client.getEntity(username)
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err)

            if (
                msg.includes('USERNAME_NOT_OCCUPIED') ||
                msg.includes('USERNAME_INVALID') ||
                msg.includes('USER_ID_INVALID')
            ) {
                throw new AppError('USER_NOT_FOUND', 404)
            }

            if (msg.includes('FLOOD_WAIT'))
                throw new AppError('FLOOD_WAIT', 429)

            if (
                msg.toLowerCase().includes('timeout') ||
                msg.includes('ECONNRESET') ||
                msg.includes('ETIMEDOUT') ||
                msg.includes('ENOTFOUND')
            ) {
                throw new AppError('NETWORK_ERROR', 503)
            }

            throw new AppError('TELEGRAM_ERROR', 502)
        }
    }

    async sendMessage(target: EntityLike, message: string): Promise<void> {
        const client = await this.getAuthorizedClient()

        try {
            await client.sendMessage(target, { message })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err)

            if (msg.includes('FLOOD_WAIT'))
                throw new AppError('FLOOD_WAIT', 429)

            if (
                msg.toLowerCase().includes('timeout') ||
                msg.includes('ECONNRESET') ||
                msg.includes('ETIMEDOUT') ||
                msg.includes('ENOTFOUND')
            ) {
                throw new AppError('NETWORK_ERROR', 503)
            }

            throw new AppError('TELEGRAM_ERROR', 502)
        }
    }
}

export const telegramService = new TelegramService()
