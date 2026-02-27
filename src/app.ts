import express from 'express'
import { authRoutes } from './routes/auth.routes'
import { messagesRoutes } from './routes/messages.routes'
import { errorHandler } from './middlewares/errorHandler'

export function createApp() {
    const app = express()

    app.use(express.json())

    app.use('/auth', authRoutes)
    app.use('/messages', messagesRoutes)

    app.use((_req, res) => {
        res.status(404).json({ success: false, error: 'NOT_FOUND' })
    })

    app.use(errorHandler)

    return app
}
