const express = require('express');
const session = require('express-session');
const { randomBytes } = require('crypto');

const { authenticated, auth } = require('./router/auth_users');
const { general } = require('./router/general');

const app = express();

app.use(express.json());

// Configure session authentication
app.use('/customer', session({

    secret: randomBytes(32).toString('hex'),

    resave: false,

    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 3600000
    }

}));

// Protect authenticated routes
app.use('/customer/auth', auth);

// Registered user routes
app.use('/customer', authenticated);

// General user routes
app.use('/', general);

// Start the server
app.listen(5000, () => {
    console.log('Server running at http://localhost:5000');
});