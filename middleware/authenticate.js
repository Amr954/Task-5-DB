const JWT = require("jsonwebtoken")
const User = require('../models/user')

const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization').replace('Bearer ', '')
        console.log(token);
        const decode = JWT.verify(token, 'Amr500')
        console.log(decode);

        const user = await User.findOne({ _id: decode._id, tokens: token })
        console.log(user);
        if (!user) {
            throw new Error()
        }
        req.user = user
        req.token = token
        next()
    }
    catch (e) {
        res.status(401).send({ e: 'Please authenticate' })
    }
}
module.exports = auth