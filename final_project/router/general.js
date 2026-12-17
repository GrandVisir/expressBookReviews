const express = require('express');
const axios = require('axios');
const books = require('./booksdb');
const { register } = require('./auth_users');
const public_users = express.Router();


// Task 1 - Get all books
public_users.get('/', (req, res) => {
    res.json(books);
});

// Task 2 - Get book by ISBN
public_users.get('/isbn/:isbn', (req, res) => {
    const { isbn } = req.params;
    if (!Object.hasOwn(books, isbn)) {
        return res.status(404).json({
            message: 'Book not found.'
        });
    }
    res.json(books[isbn]);
});

// Search function for author and title
function search(field, value) {
    return Object.values(books).filter(book =>
        book[field].toLowerCase() ===
        value.trim().toLowerCase()
    );
}

// Task 3 - Get books by author
public_users.get('/author/:author', (req, res) => {
    res.json(search('author', req.params.author));
});

// Task 4 - Get books by title
public_users.get('/title/:title', (req, res) => {
    res.json(search('title', req.params.title));
});

// Task 5 - Get book reviews
public_users.get('/review/:isbn', (req, res) => {
    const { isbn } = req.params;
    if (!Object.hasOwn(books, isbn)) {
        return res.status(404).json({
            message: 'Book not found.'
        });
    }
    const reviews = books[isbn].reviews;
    if (!Object.keys(reviews).length) {
        return res.json({
            message: 'No reviews found for this book.'
        });
    }
    res.json(reviews);
});

// Task 6 - Register a new user
public_users.post('/register', register);

// Task 10 - Axios asynchronous methods
const base = 'http://127.0.0.1:5000';

// Get all books using Async/Await
async function getAllBooks() {
    const response = await axios.get(base + '/');
    return response.data;
}

// Task 11 - Get books by ISBN using Promises
function getBooksByISBN(isbn) {
    return axios.get(
        base + '/isbn/' + encodeURIComponent(isbn)
    ).then(response => response.data);
}


// Task 12 - Get books by author using Async/Await
async function getBooksByAuthor(author) {
    const response = await axios.get(
        base + '/author/' + encodeURIComponent(author)
    );
    return response.data;
}

// Task 13 - Get books by title using Async/Await
async function getBooksByTitle(title) {
    const response = await axios.get(
        base + '/title/' + encodeURIComponent(title)
    );
    return response.data;
}

// Execute Axios methods when running this file directly
if (require.main === module) {
    const isbn = Object.keys(books)[0];
    const { author, title } = books[isbn];
    Promise.all([
        getAllBooks(),
        getBooksByISBN(isbn),
        getBooksByAuthor(author),
        getBooksByTitle(title)
    ])
    .then(([all, byISBN, byAuthor, byTitle]) => {
        console.log(JSON.stringify({
            all,
            byISBN,
            byAuthor,
            byTitle
        }, null, 2));
    })
    .catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    });
}

// Export router and Axios methods
module.exports = {
    general: public_users,
    getAllBooks,
    getBooksByISBN,
    getBooksByAuthor,
    getBooksByTitle
};