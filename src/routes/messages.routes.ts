import { Router } from 'express'
import { sendMessage } from '../controllers/messages.controller'
import { validateSendMessageMiddleware } from '../middlewares/validate'

export const messagesRoutes = Router()

messagesRoutes.post('/send', validateSendMessageMiddleware, sendMessage)
