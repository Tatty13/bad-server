import { Request, Express } from 'express'
import multer, { FileFilterCallback } from 'multer'
import crypto from 'crypto'
import { mkdirSync } from 'fs'
import { join } from 'path'

type DestinationCallback = (error: Error | null, destination: string) => void
type FileNameCallback = (error: Error | null, filename: string) => void

const extensionByMimeType: Record<string, string> = {
    'image/png': '.png',
    'image/jpg': '.jpg',
    'image/jpeg': '.jpeg',
    'image/gif': '.gif',
    'image/svg+xml': '.svg',
}

const storage = multer.diskStorage({
    destination: (
        _req: Request,
        _file: Express.Multer.File,
        cb: DestinationCallback
    ) => {
        const destinationPath = join(
            __dirname,
            process.env.UPLOAD_PATH_TEMP
                ? `../public/${process.env.UPLOAD_PATH_TEMP}`
                : '../public'
        )

        mkdirSync(destinationPath, { recursive: true })

        cb(null, destinationPath)
    },

    filename: (
        _req: Request,
        file: Express.Multer.File,
        cb: FileNameCallback
    ) => {
        const extension = extensionByMimeType[file.mimetype]
        if (!extension) {
            return cb(new Error('Unsupported file type'), '')
        }
        return cb(null, `${crypto.randomUUID()}${extension}`)
    },
})

const types = Object.keys(extensionByMimeType)

export const MAX_UPLOAD_FILE_SIZE = 10 * 1024 * 1024
export const MIN_UPLOAD_FILE_SIZE = 2 * 1024

export const isValidImageSignature = (
    mimeType: string,
    header: Buffer
) => {
    switch (mimeType) {
        case 'image/png':
            return header
                .subarray(0, 8)
                .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
        case 'image/jpeg':
        case 'image/jpg':
            return header.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))
        case 'image/gif':
            return ['GIF87a', 'GIF89a'].includes(
                header.subarray(0, 6).toString('ascii')
            )
        case 'image/svg+xml':
            return /<svg(?:\s|>)/i.test(header.toString('utf8'))
        default:
            return false
    }
}

const fileFilter = (
    _req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
) => {
    if (!types.includes(file.mimetype)) {
        return cb(null, false)
    }

    return cb(null, true)
}

export default multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_UPLOAD_FILE_SIZE,
        files: 1,
    },
})
