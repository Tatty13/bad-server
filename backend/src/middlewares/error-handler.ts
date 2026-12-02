import { ErrorRequestHandler } from 'express'
import multer from 'multer'

const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
    const isMulterError = err instanceof multer.MulterError
    let statusCode = err.statusCode || 500
    if (isMulterError) {
        statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    }

    let message = statusCode === 500 ? 'На сервере произошла ошибка' : err.message
    if (isMulterError && err.code === 'LIMIT_FILE_SIZE') {
        message = 'Размер файла превышает допустимый лимит'
    }
    console.log(err)

    res.status(statusCode).send({ message })

    next()
}

export default errorHandler
