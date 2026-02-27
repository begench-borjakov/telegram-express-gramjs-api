import { Router } from 'express'
import { sendToPhone, sendToUsername } from '../controllers/messages.controller'
import {
    validateSendToPhone,
    validateSendToUsername,
} from '../middlewares/validate'

export const messagesRoutes = Router()

messagesRoutes.post('/send', validateSendToPhone, sendToPhone)

messagesRoutes.post('/send/username', validateSendToUsername, sendToUsername)
