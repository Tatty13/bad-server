import BadRequestError from '../errors/bad-request-error'

const MAX_PAGE_SIZE = 10

export default function parsePagination(page: unknown, limit: unknown) {
    if (
        (typeof page !== 'string' && typeof page !== 'number') ||
        (typeof limit !== 'string' && typeof limit !== 'number')
    ) {
        throw new BadRequestError('Некорректные параметры пагинации')
    }

    const pageNumber = Number(page)
    const limitNumber = Number(limit)
    if (
        !Number.isSafeInteger(pageNumber) ||
        pageNumber < 1 ||
        !Number.isSafeInteger(limitNumber) ||
        limitNumber < 1
    ) {
        throw new BadRequestError('Некорректные параметры пагинации')
    }

    return { page: pageNumber, limit: Math.min(limitNumber, MAX_PAGE_SIZE) }
}
