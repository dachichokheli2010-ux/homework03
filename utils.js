import fs from 'fs/promises'

export async function readData(file) {
    const data = await fs.readFile(file, 'utf-8')
    return JSON.parse(data)
}

export async function writeData(file, data) {
    await fs.writeFile(file, JSON.stringify(data, null, 2))
}

// ფეჯინეიშენი: ?page=1&take=3
export function paginate(items, query) {
    const page = Math.max(Number(query.page) || 1, 1)
    const take = Math.min(Math.max(Number(query.take) || 5, 1), 50)
    const start = (page - 1) * take

    return {
        total: items.length,
        page,
        take,
        totalPages: Math.ceil(items.length / take),
        data: items.slice(start, start + take),
    }
}

// წაშლისას ჰედერის შემოწმება: უნდა მოყვეს  secret: 12345
export function checkDeleteHeader(req, res, next) {
    const secret = req.headers['secret']
    if (!secret) return res.status(401).json({ message: 'secret header is required to delete' })
    if (secret !== '12345') return res.status(403).json({ message: 'wrong secret, permission denied' })
    next()
}
