const express = require('express')
const User = require('../models/user')
const auth = require('../middleware/authenticate')
const router = express.Router()

router.post('/register', async (req, res) => {
    try {
        const user = new User(req.body)
        await user.save()
        res.status(201).send(user)
    }
    catch (e) {
        res.status(400).send(e)
    }
})

// Login :

router.post('/login', async (req, res) => {
    try {
        const user = await User.findByCredentials(req.body.email, req.body.password);
        const token = await user.generateToken()
        res.status(200).send({ u: user, t: token })
    }
    catch (e) {
        res.status(400).send(e.message)
    }
})



router.post('/register',async (req, res) => {
    try {
        const user = new User(req.body)
        const token = await user.generateToken()

        await user.save()
        res.status(201).send({ user, token })
    }
    catch (err) {
        res.status(400).send(err)
    }
})

module.exports = router