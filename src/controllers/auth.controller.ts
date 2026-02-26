import type { Request, Response } from 'express'

export async function getAuthStatus(_req: Request, res: Response) {
    res.json({ authorized: false })
}
