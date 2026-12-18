import { Router } from 'express'
import { readData, writeData, paginate, checkDeleteHeader } from '../utils.js'

const router = Router()
const FILE = 'data/blogs.json'

// GET /blogs?page=1&take=5
router.get('/', async (req, res) => {
    const blogs = await readData(FILE)
    res.json(paginate(blogs, req.query))
})

router.get('/:id', async (req, res) => {
    const blogs = await readData(FILE)
    const blog = blogs.find((b) => b.id === Number(req.params.id))
    if (!blog) return res.status(404).json({ message: 'blog not found' })
    res.json(blog)
})

router.post('/', async (req, res) => {
    const { title, content, author } = req.body
    if (!title || !content) {
        return res.status(400).json({ message: 'title and content are required' })
    }

    const blogs = await readData(FILE)
    const lastId = blogs.length ? blogs[blogs.length - 1].id : 0
    const newBlog = { id: lastId + 1, title, content, author: author || 'anonymous' }
    blogs.push(newBlog)
    await writeData(FILE, blogs)
    res.status(201).json(newBlog)
})

router.put('/:id', async (req, res) => {
    const blogs = await readData(FILE)
    const index = blogs.findIndex((b) => b.id === Number(req.params.id))
    if (index === -1) return res.status(404).json({ message: 'blog not found' })

    const { title, content, author } = req.body
    blogs[index] = {
        ...blogs[index],
        ...(title && { title }),
        ...(content && { content }),
        ...(author && { author }),
    }
    await writeData(FILE, blogs)
    res.json(blogs[index])
})

router.delete('/:id', checkDeleteHeader, async (req, res) => {
    const blogs = await readData(FILE)
    const index = blogs.findIndex((b) => b.id === Number(req.params.id))
    if (index === -1) return res.status(404).json({ message: 'blog not found' })

    const [deleted] = blogs.splice(index, 1)
    await writeData(FILE, blogs)
    res.json({ message: 'blog deleted', blog: deleted })
})

export default router
