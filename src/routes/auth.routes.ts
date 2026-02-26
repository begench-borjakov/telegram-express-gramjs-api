import { Router } from 'express'
import { getAuthStatus } from '../controllers/auth.controller'

export const authRoutes = Router()

authRoutes.get('/status', getAuthStatus)
