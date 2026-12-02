import { errors } from 'celebrate'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import 'dotenv/config'
import express, { json, urlencoded } from 'express'
import mongoose from 'mongoose'
import path from 'path'
import rateLimit, { ipKeyGenerator } from 'express-rate-limit'
import { DB_ADDRESS, ORIGIN_ALLOW } from './config'
import errorHandler from './middlewares/error-handler'
import serveStatic from './middlewares/serverStatic'
import routes from './routes'

const { PORT = 3000 } = process.env
const app = express()

const parsePositiveInteger = (name: string, fallback: number) => {
    const value = process.env[name]
    if (value === undefined) {
        return fallback
    }
    const parsedValue = Number(value)
    if (!Number.isSafeInteger(parsedValue) || parsedValue < 1) {
        throw new Error(`${name} must be a positive integer`)
    }
    return parsedValue
}

const rateLimitWindowMs =
    parsePositiveInteger('RATE_LIMIT_DURATION', 60) * 1000
const rateLimitLimit = parsePositiveInteger('RATE_LIMIT_POINTS', 1000)

app.set('trust proxy', 1)
app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    return next()
})
app.use(cookieParser())
app.use(
    rateLimit({
        windowMs: rateLimitWindowMs,
        limit: rateLimitLimit,
        keyGenerator: (req) =>
            `${ipKeyGenerator(req.ip ?? 'unknown')}:${req.path}`,
        skip: (req) =>
            process.env.RATE_LIMITED === 'false' ||
            (req.method === 'GET' &&
                ['/auth/csrf', '/auth/csrf-token'].includes(req.path)),
        standardHeaders: true,
        legacyHeaders: false,
    })
)

const allowedOrigins = new Set(
    ORIGIN_ALLOW.split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)
)
const corsMiddleware = cors({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, [...allowedOrigins][0] || false)
        }
        if (allowedOrigins.has(origin)) {
            return callback(null, origin)
        }
        return callback(null, false)
    },
    credentials: true,
})
app.use(corsMiddleware)

app.use(serveStatic(path.join(__dirname, 'public')))

app.use(urlencoded({ extended: true, limit: '100kb' }))
app.use(json({ limit: '100kb' }))

app.use(routes)
app.use(errors())
app.use(errorHandler)

// eslint-disable-next-line no-console

const bootstrap = async () => {
    try {
        await mongoose.connect(DB_ADDRESS)
        await app.listen(PORT, () => console.log('ok'))
    } catch (error) {
        console.error(error)
    }
}

bootstrap()
