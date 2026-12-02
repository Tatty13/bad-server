import { NextFunction, Request, Response } from 'express'
import fs from 'fs'
import path from 'path'

export const resolveStaticFilePath = (
    baseDir: string,
    requestPath: string
): string | null => {
    const resolvedBaseDir = path.resolve(baseDir)
    const filePath = path.resolve(resolvedBaseDir, `.${requestPath}`)
    const relativePath = path.relative(resolvedBaseDir, filePath)

    if (
        relativePath === '..' ||
        relativePath.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relativePath)
    ) {
        return null
    }

    return filePath
}

export default function serveStatic(baseDir: string) {
    return (req: Request, res: Response, next: NextFunction) => {
        const filePath = resolveStaticFilePath(baseDir, req.path)
        if (!filePath) {
            return next()
        }

        // Проверяем, существует ли файл
        fs.access(filePath, fs.constants.F_OK, (err) => {
            if (err) {
                // Файл не существует отдаем дальше мидлварам
                return next()
            }
            if (path.extname(filePath).toLowerCase() === '.svg') {
                res.setHeader(
                    'Content-Security-Policy',
                    "default-src 'none'; style-src 'unsafe-inline'; sandbox"
                )
            }
            // Файл существует, отправляем его клиенту
            return res.sendFile(filePath, (sendError) => {
                if (sendError) {
                    next(sendError)
                }
            })
        })
    }
}
