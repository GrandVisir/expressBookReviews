const express = require('express');
const jwt = require('jsonwebtoken');
const {
    randomBytes,
    scrypt,
    timingSafeEqual
} = require('crypto');
const hash = require('util').promisify(scrypt);
const books = require('./booksdb');
const regd_users = express.Router();
const users = new Map();
const secret = randomBytes(32).toString('hex');


// Task 6 - Register a new user
async function register(req, res, next) {
    const { username, password } = req.body || {};
    if (
        typeof username !== 'string' ||
        !username.trim() ||
        username === '__proto__' ||
        typeof password !== 'string' ||
        !password.trim()
    ) {
        return res.status(400).json({
            message: 'Valid username and password required.'
        });
    }
    try {
        const salt = randomBytes(16);
        const digest = await hash(password, salt, 64);
        // Check for duplicate usernames
        if (users.has(username)) {
            return res.status(409).json({
                message: 'Username already exists.'
            });

        }
        users.set(username, {
            salt,
            digest
        });
        res.status(201).json({
            message: 'User successfully registered.'
        });
    } catch (error) {
        next(error);
    }
}

// Task 7 - Login
regd_users.post('/login', async (req, res, next) => {
    const { username, password } = req.body || {};
    const user = users.get(username);
    try {
        if (
            !user ||
            typeof password !== 'string' ||
            !timingSafeEqual(
                user.digest,
                await hash(password, user.salt, 64)
            )
        ) {
            return res.status(401).json({
                message: 'Invalid username or password.'
            });
        }
        // Create JWT and save it in the session
        req.session.token = jwt.sign(
            { username },
            secret,
            { expiresIn: '1h' }
        );
        res.json({
            message: 'Login successful.'
        });
    } catch (error) {
        next(error);
    }
});

// Authentication middleware
function auth(req, res, next) {
    try {
        req.username = jwt.verify(
            req.session.token,
            secret
        ).username;
    } catch {
        return res.status(401).json({
            message: 'Please log in first.'
        });
    }
    next();
}

// Task 8 - Add or modify a review
regd_users.put('/auth/review/:isbn', (req, res) => {
    const { isbn } = req.params;
    if (!Object.hasOwn(books, isbn)) {
        return res.status(404).json({
            message: 'Book not found.'
        });
    }
    const review = req.query.review;
    if (
        typeof review !== 'string' ||
        !review.trim()
    ) {
        return res.status(400).json({
            message: 'A review is required.'
        });
    }
    const reviews = books[isbn].reviews;
    const exists = Object.hasOwn(
        reviews,
        req.username
    );
    reviews[req.username] = review.trim();
    res.json({
        message: exists
            ? 'Review updated.'
            : 'Review added.',
        reviews
    });
});

// Task 9 - Delete a review
regd_users.delete('/auth/review/:isbn', (req, res) => {
    const { isbn } = req.params;
    if (!Object.hasOwn(books, isbn)) {
        return res.status(404).json({
            message: 'Book not found.'
        });

    }
    const reviews = books[isbn].reviews;
    if (!Object.hasOwn(reviews, req.username)) {
        return res.status(404).json({
            message: 'You have no review for this book.'
        });
    }
    delete reviews[req.username];
    res.json({
        message: 'Review deleted.',
        reviews
    });
});

// Export router and authentication functions
module.exports = {
    authenticated: regd_users,
    register,
    auth
};