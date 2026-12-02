const assert = require('node:assert/strict')
const path = require('node:path')
const { test } = require('node:test')

process.env.AUTH_ACCESS_TOKEN_SECRET =
    'test-access-token-secret-32-characters-minimum'
process.env.AUTH_REFRESH_TOKEN_SECRET =
    'test-refresh-token-secret-32-characters-minimum'

const csrf = require('../dist/middlewares/csrf')
const { isValidImageSignature } = require('../dist/middlewares/file')
const { resolveStaticFilePath } = require('../dist/middlewares/serverStatic')
const Order = require('../dist/models/order').default
const parsePagination = require('../dist/utils/pagination').default

const { issueCsrfToken } = require('../dist/controllers/auth')

function runCsrfMiddleware(cookieToken, headerToken) {
    return new Promise((resolve) => {
        csrf.default(
            {
                cookies: { _csrf: cookieToken },
                header: () => headerToken,
            },
            {},
            (error) => resolve(error)
        )
    })
}

test('CSRF middleware accepts a signed cookie token echoed in the header', async () => {
    const token = csrf.createCsrfToken()
    const error = await runCsrfMiddleware(token, token)

    assert.equal(error, undefined)
})

test('CSRF middleware rejects a missing or mismatched token', async () => {
    const token = csrf.createCsrfToken()

    assert.equal((await runCsrfMiddleware(token, undefined)).statusCode, 403)
    assert.equal((await runCsrfMiddleware(token, 'invalid')).statusCode, 403)
})

test('CSRF middleware accepts the _csrf cookie', async () => {
    const token = csrf.createCsrfToken()

    assert.equal(await runCsrfMiddleware(token, token), undefined)
})

test('CSRF endpoint returns a token and sets the _csrf cookie', () => {
    const cookies = new Map()
    const response = {
        cookie(name, value) {
            cookies.set(name, value)
            return this
        },
        json(body) {
            return body
        },
    }

    const result = issueCsrfToken({}, response)

    assert.equal(result.success, true)
    assert.equal(typeof result.csrfToken, 'string')
    assert.equal(cookies.get('_csrf'), result.csrfToken)
    assert.equal(cookies.has('csrfToken'), false)
})

test('static file resolution confines requests to the public directory', () => {
    const baseDir = path.resolve('public')

    assert.equal(
        resolveStaticFilePath(baseDir, '/images/item.png'),
        path.resolve(baseDir, './images/item.png')
    )
    assert.equal(resolveStaticFilePath(baseDir, '/../../package.json'), null)
})

test('pagination caps oversized limits and rejects invalid values', () => {
    assert.deepEqual(parsePagination('2', '100'), { page: 2, limit: 10 })
    assert.deepEqual(parsePagination('1', '1000'), { page: 1, limit: 10 })
    assert.throws(() => parsePagination('0', '10'), { statusCode: 400 })
    assert.throws(() => parsePagination('1', '0'), { statusCode: 400 })
    assert.throws(() => parsePagination({ $gt: 0 }, '10'), {
        statusCode: 400,
    })
})

test('image upload validates file signatures against the declared MIME type', () => {
    const pngSignature = Buffer.from([
        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ])

    assert.equal(isValidImageSignature('image/png', pngSignature), true)
    assert.equal(isValidImageSignature('image/png', Buffer.alloc(512)), false)
})

test('order comments are escaped before persistence', () => {
    const comment =
        'Catch you <img src="https://placehold.co/1" onload="alert(1)">'
    const order = new Order({ comment })

    assert.notEqual(order.comment, comment)
    assert.equal(order.comment.includes('<img'), false)
})
