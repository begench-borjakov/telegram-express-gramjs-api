import 'dotenv/config'
import { createApp } from './app'
import { telegramService } from './services/telegram.service'

const PORT = Number(process.env.PORT ?? 3000)

async function bootstrap() {
    await telegramService.init()

    const app = createApp()

    app.listen(PORT, () => {
        console.log(`Server started on http://localhost:${PORT}`)
    })
}

bootstrap().catch((err) => {
    console.error('Fatal bootstrap error:', err)
    process.exit(1)
})
