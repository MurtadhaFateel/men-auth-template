//Import hash password encryption - bcrypt
const bcrypt = require("bcrypt");

const User = require('../models/user.js')

const showSignUpForm = (req, res) => {
    res.render('auth/sign-up.ejs')
}

const signUp = async (req, res) => {

    const userInDatabase = await User.findOne({ username: req.body.username })

    if(!userInDatabase) {
        return res.send('Login failed. Please try again.')
    } 

    const validPassword = bcrypt.compareSync(
        req.body.password,
        userInDatabase.password
    )

    if(!validPassword) {
        return res.send('Login failed. Please try again.')
    }

    if(userInDatabase) {
        return res.send('Username already taken.')
    }
    
    if (req.body.password !== req.body.confirmPassword) {
        return res.send('Password and Confirm Password must match')
    }

    //Hashed Password
    const hashedPassword = bcrypt.hashSync(req.body.password, 10)
    req.body.password = hashedPassword

    //Validation Logic
    const createdUser = await User.create(req.body)
    //******/
    req.session.user = {
        username: createdUser.username,
        _id: createdUser._id,
    }
    //******/
    req.session.save(() => {
        res.redirect('/')
    })
}

const showSignInForm = (req, res) => {
    res.render('auth/sign-in.ejs')
}

const signIn = async (req, res) => {
    const userInDatabase = await User.findOne({ username: req.body.username })

    if(!userInDatabase) {
        res.send('Login failed, please try again.')
    }

    const validPassword = bcrypt.compareSync(req.body.password, userInDatabase.password)

    if(!validPassword) {
        return res.send('Login failed, please try again.')
    }

    //
    req.session.user = {
        username: userInDatabase.username,
        _id: userInDatabase._id,
    }
    //
    req.session.save(() => {
        res.redirect('/')
    })
}

const signOut = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/')
    })
}

const showDashboard = (req, res) => {

    res.render('dashboard.ejs')
}

module.exports = {
    //Receives req & res - route handler
    showSignUpForm,
    signUp,
    showSignInForm,
    signIn,
    signOut,
    showDashboard,
}
