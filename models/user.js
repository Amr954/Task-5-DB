const mongoose = require('mongoose')
const validator = require('validator')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        trim: true,
        minlength: 8,
        validate(val) {
            let password = new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])");
            if (!password.test(val)) {
                throw new Error("password must include uppercase, numbers, speacial characters")
            }
        }
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        unique: true,
        validate(val) {
            if (!validator.isEmail(val)) {
                throw new Error('email is invalid')
            }
        }
    },
    tokens: [
        {
            type: String,
            required: true
        }
    ]
})

userSchema.pre('save', async function () {
    const user = this
    console.log(user);
    if (user.isModified('password'))
        user.password = await bcrypt.hash(user.password, 8)
});


// Login :

userSchema.statics.findByCredentials = async (em, pass) => {
    const user = await User.findOne({ email: em })
    console.log(user);
    if (!user) {
        throw new Error("unable to login")
    }
    console.log(user);
    const isMatch = await bcrypt.compare(pass, user.password)
    if (!isMatch) {
        throw new Error("unable to login")
    }
    return user;

}

////////////////////////////////////////////////////////////////////

userSchema.methods.generateToken = async function () {
    const user = this;
    const token = jwt.sign({ _id: user._id.toString() }, "Amr500")
    user.tokens = user.tokens.concat(token)
    await user.save()
    return token
}

////////////////////////////////////////////////////////////////////
//  hide private data to the front-end developer

userSchema.methods.toJSON = function () {
    const user = this;

    const userObject = user.toObject()

    delete userObject.password
    delete userObject.tokens

    return userObject
}

const User = mongoose.model('User', userSchema)
module.exports = User