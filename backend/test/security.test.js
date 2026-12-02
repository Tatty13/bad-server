const assert = require('node:assert/strict')
const path = require('node:path')
const { test } = require('node:test')

process.env.AUTH_ACCESS_TOKEN_SECRET =
    'test-access-token-secret-32-characters-minimum'
process.env.AUTH_REFRESH_TOKEN_SECRET =
    'test-refresh-token-secret-32-characters-minimum'

const csrf = require('../dist/middlewares/csrf')
const { resolveStaticFilePath } = require('../dist/middlewares/serverStatic')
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

test('pagination rejects invalid and unbounded limits', () => {
    assert.deepEqual(parsePagination('2', '100'), { page: 2, limit: 100 })
    assert.throws(() => parsePagination('0', '10'), { statusCode: 400 })
    assert.throws(() => parsePagination('1', '101'), { statusCode: 400 })
    assert.throws(() => parsePagination({ $gt: 0 }, '10'), {
        statusCode: 400,
    })
})
