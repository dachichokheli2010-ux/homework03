import express from 'express'
import animalsRouter from './routes/animals.js'
import blogsRouter from './routes/blogs.js'

const app = express()
const PORT = 3000

app.use(express.json())

app.use('/animals', animalsRouter)
app.use('/blogs', blogsRouter)

app.use((req, res) => {
    res.status(404).json({ message: 'route not found' })
})

app.listen(PORT, () => {
    console.log(`server running on http://localhost:${PORT}`)
})
