import { NextFunction, Request, Response } from 'express'
import { constants } from 'http2'
import { open, unlink } from 'fs/promises'
import { basename } from 'path'
import BadRequestError from '../errors/bad-request-error'
import {
    isValidImageSignature,
    MAX_UPLOAD_FILE_SIZE,
    MIN_UPLOAD_FILE_SIZE,
} from '../middlewares/file'

export const uploadFile = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { file } = req
    if (!file) {
        return next(new BadRequestError('Файл не загружен'))
    }
    try {
        if (
            file.size <= MIN_UPLOAD_FILE_SIZE ||
            file.size > MAX_UPLOAD_FILE_SIZE
        ) {
            await unlink(file.path)
            return next(new BadRequestError('Недопустимый размер файла'))
        }

        const fileHandle = await open(file.path, 'r')
        let header: Buffer
        try {
            header = Buffer.alloc(512)
            const { bytesRead } = await fileHandle.read(
                header,
                0,
                header.length,
                0
            )
            header = header.subarray(0, bytesRead)
        } finally {
            await fileHandle.close()
        }

        if (!isValidImageSignature(file.mimetype, header)) {
            await unlink(file.path)
            return next(new BadRequestError('Файл не является допустимым изображением'))
        }

        const fileName = process.env.UPLOAD_PATH
            ? `/${process.env.UPLOAD_PATH}/${file.filename}`
            : `/${file.filename}`
        return res.status(constants.HTTP_STATUS_CREATED).send({
            fileName,
            originalName: basename(file.originalname.replace(/[\\/]/g, '/')),
        })
    } catch (error) {
        if (file) {
            try {
                await unlink(file.path)
            } catch (cleanupError) {
                return next(cleanupError)
            }
        }
        return next(error)
    }
}

export default {}
