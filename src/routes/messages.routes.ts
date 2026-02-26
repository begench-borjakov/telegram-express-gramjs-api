import { Router } from 'express'
import { sendMessage } from '../controllers/messages.controller'

export const messagesRoutes = Router()

messagesRoutes.post('/send', sendMessage)
