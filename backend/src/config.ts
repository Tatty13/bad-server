import crypto from 'crypto'
import { CookieOptions } from 'express'
import ms from 'ms'

export const { PORT = '3000' } = process.env
export const { DB_ADDRESS = 'mongodb://127.0.0.1:27017/weblarek' } = process.env
const requireSecret = (name: string) => {
    const secret = process.env[name]
    if (secret && Buffer.byteLength(secret) >= 32) {
        return secret
    }
    if (process.env.NODE_ENV === 'production') {
        throw new Error(`${name} must be set to at least 32 characters`)
    }

    if (secret) {
        throw new Error(`${name} must be set to at least 32 characters`)
    }

    const generatedSecret = crypto.randomBytes(32).toString('hex')
    console.warn(
        `${name} is not set; using an ephemeral secret outside production`
    )
    return generatedSecret
}

export const CSRF_COOKIE_NAME = '_csrf'
export const ORIGIN_ALLOW = process.env.ORIGIN_ALLOW || 'http://localhost:5173'
export const COOKIE_SECURE =
    process.env.AUTH_COOKIE_SECURE === 'true' ||
    process.env.NODE_ENV === 'production'

export const ACCESS_TOKEN = {
    secret: requireSecret('AUTH_ACCESS_TOKEN_SECRET'),
    expiry: process.env.AUTH_ACCESS_TOKEN_EXPIRY || '10m',
}
const refreshSecret = requireSecret('AUTH_REFRESH_TOKEN_SECRET')
if (refreshSecret === ACCESS_TOKEN.secret) {
    throw new Error('Access and refresh token secrets must be different')
}

export const REFRESH_TOKEN = {
    secret: refreshSecret,
    expiry: process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d',
    cookie: {
        name: 'refreshToken',
        options: {
            httpOnly: true,
            sameSite: 'strict',
            secure: COOKIE_SECURE,
            maxAge: ms(process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d'),
            path: '/',
        } as CookieOptions,
    },
}
