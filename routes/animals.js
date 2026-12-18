import { Router } from 'express'
import { readData, writeData, paginate, checkDeleteHeader } from '../utils.js'

const router = Router()
const FILE = 'data/animals.json'

// GET /animals?color=red&species=dog&page=1&take=5
router.get('/', async (req, res) => {
    let animals = await readData(FILE)
    const { color, species } = req.query

    if (color) animals = animals.filter((a) => a.color.toLowerCase() === color.toLowerCase())
    if (species) animals = animals.filter((a) => a.species.toLowerCase() === species.toLowerCase())

    res.json(paginate(animals, req.query))
})

router.get('/:id', async (req, res) => {
    const animals = await readData(FILE)
    const animal = animals.find((a) => a.id === Number(req.params.id))
    if (!animal) return res.status(404).json({ message: 'animal not found' })
    res.json(animal)
})

router.post('/', async (req, res) => {
    const { name, species, color, age } = req.body
    if (!name || !species || !color) {
        return res.status(400).json({ message: 'name, species and color are required' })
    }

    const animals = await readData(FILE)
    const lastId = animals.length ? animals[animals.length - 1].id : 0
    const newAnimal = { id: lastId + 1, name, species, color, age: Number(age) || 0 }
    animals.push(newAnimal)
    await writeData(FILE, animals)
    res.status(201).json(newAnimal)
})

router.put('/:id', async (req, res) => {
    const animals = await readData(FILE)
    const index = animals.findIndex((a) => a.id === Number(req.params.id))
    if (index === -1) return res.status(404).json({ message: 'animal not found' })

    const { name, species, color, age } = req.body
    animals[index] = {
        ...animals[index],
        ...(name && { name }),
        ...(species && { species }),
        ...(color && { color }),
        ...(age !== undefined && { age: Number(age) }),
    }
    await writeData(FILE, animals)
    res.json(animals[index])
})

router.delete('/:id', checkDeleteHeader, async (req, res) => {
    const animals = await readData(FILE)
    const index = animals.findIndex((a) => a.id === Number(req.params.id))
    if (index === -1) return res.status(404).json({ message: 'animal not found' })

    const [deleted] = animals.splice(index, 1)
    await writeData(FILE, animals)
    res.json({ message: 'animal deleted', animal: deleted })
})

export default router
