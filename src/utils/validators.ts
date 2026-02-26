export function isNonEmptyString(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0
}

export function normalizePhone(phone: string): string {
    return phone.replace(/[\s()-]/g, '')
}

export function isValidPhone(phone: string): boolean {
    const p = normalizePhone(phone)

    return /^\+\d{10,15}$/.test(p)
}

export function normalizeUsername(username: string): string {
    return username.startsWith('@') ? username.slice(1) : username
}

export function isValidUsername(username: string): boolean {
    const u = normalizeUsername(username)
    return /^[a-zA-Z0-9_]{5,32}$/.test(u)
}
