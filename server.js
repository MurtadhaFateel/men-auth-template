// --------------- IMPORTS ------------------- //
const dotenv = require("dotenv")
dotenv.config()
const isSignedIn = require('./middleware/is-signed-in')
const passUserToView = require('./middleware/pass-user-to-view')
const authCtrl = require('./controllers/auth')
const express = require("express")
const app = express()

const mongoose = require("mongoose")
const methodOverride = require("method-override")
const morgan = require("morgan")
const session = require('express-session')
//Destructuring 
const { MongoStore } = require('connect-mongo')


// ---------- MONGODB CONNECTION ------------- //
mongoose.connect(process.env.MONGODB_URI)

mongoose.connection.on("connected", () => {
    console.log(`Connected to MongoDB ${mongoose.connection.name} 🥭`)
})

// -------------- MIDDLEWARE ----------------- //
app.use(express.urlencoded({ extended: false }))
app.use(methodOverride("_method"))
app.use(express.static('public'))
app.use(morgan('dev'))
app.use(session({
    secret: process.env.SESSION_SECRECT,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7
    },
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI
    }),
}))
app.use(passUserToView)
// ---------------- ROUTES ------------------- //
//GET 
app.get('/', (req, res) => {
    res.render('home.ejs')
})
//GET
app.get('/auth/sign-up', authCtrl.showSignUpForm)
//POST
app.post('/auth/sign-up', authCtrl.signUp)
//GET
app.get('/auth/sign-in', authCtrl.showSignInForm)
//POST
app.post('/auth/sign-in', authCtrl.signIn)
//DELETE
app.delete('/auth/sign-out', authCtrl.signOut)
//GET
app.get('/dashboard', isSignedIn, authCtrl.showDashboard)

// ------------ SERVER LISTENING ------------- //
// Set the port from environment variable or default to 3000
const port = process.env.PORT ? process.env.PORT : "3000"

// app.get('/auth/home', authCtrl.home)

app.listen(port, () => {
  console.log(`The express app is ready on port ${port}!`)
})
