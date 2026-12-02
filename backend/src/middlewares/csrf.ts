import crypto from 'crypto'
import { NextFunction, Request, Response } from 'express'
import { CSRF_TOKEN_COOKIE, REFRESH_TOKEN } from '../config'
import ForbiddenError from '../errors/forbidden-error'

export const createCsrfToken = () => {
    const nonce = crypto.randomBytes(32).toString('hex')
    const signature = crypto
        .createHmac('sha256', REFRESH_TOKEN.secret)
        .update(nonce)
        .digest('hex')

    return `${nonce}.${signature}`
}

const isValidCsrfToken = (token: string) => {
    const [nonce, signature] = token.split('.')
    if (!/^[\da-f]{64}$/.test(nonce) || !/^[\da-f]{64}$/.test(signature)) {
        return false
    }

    const expectedSignature = crypto
        .createHmac('sha256', REFRESH_TOKEN.secret)
        .update(nonce)
        .digest()
    return crypto.timingSafeEqual(
        Buffer.from(signature, 'hex'),
        expectedSignature
    )
}

const csrfProtection = (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const cookieToken = req.cookies[CSRF_TOKEN_COOKIE]
    const headerToken = req.header('X-CSRF-Token')

    if (
        typeof cookieToken !== 'string' ||
        typeof headerToken !== 'string' ||
        !isValidCsrfToken(cookieToken) ||
        !isValidCsrfToken(headerToken)
    ) {
        return next(new ForbiddenError('Недействительный CSRF-токен'))
    }

    const cookieBuffer = Buffer.from(cookieToken)
    const headerBuffer = Buffer.from(headerToken)
    if (
        cookieBuffer.length !== headerBuffer.length ||
        !crypto.timingSafeEqual(cookieBuffer, headerBuffer)
    ) {
        return next(new ForbiddenError('Недействительный CSRF-токен'))
    }

    return next()
}

export default csrfProtection
