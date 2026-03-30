const API_URL = "http://localhost:2000"

let titleInput  = document.getElementById('titleInput')
let authorInput = document.getElementById('authorInput')
let genreInput = document.getElementById('genreInput')
let yearInput = document.getElementById('yearInput')
let isbnInput = document.getElementById('isbnInput')



document.querySelector('#submitBtn').addEventListener('click', async (e)=>{
    e.preventDefault()
    let bookData = {
        title: titleInput.value,
        author: authorInput.value,
        genre: genreInput.value,
        year: yearInput.value,
        isbn: isbnInput.value
    }

    await fetch(`${API_URL}/books`, {
        method: "POST",
        headers: {"Content-Type" : "application/json"},
        body: JSON.stringify(bookData)
    })

    .then(res => {
        if(!res.ok){
        console.log("Error from backend")
        return
    }

    return res.json()
    })

    .then(data => {
        if(data.errors){
            data.errors.forEach((err)=>{
                if(err.field === "title") titleError.textContent = err.message
                if(err.field === "author") authorError.textContent = err.message
                if(err.field === "genre") genreError.textContent = err.message
                if(err.field === "year") yearError.textContent = err.message
                if(err.field === "isbn") isbnError.textContent = err.message
            })
            return
        }
        console.log(data)
    })
    .catch(error => console.error('Error:', error))
})

async function loadBooks(){
    await fetch(`${API_URL}/books`)
        .then(res =>{
            if(!res.ok){
                throw new Error("fetch failed.")
            }
            return res.json()
        })
        .then(data =>{
            books = data
            console.log(books)
            displayBook(books)
        })
        .catch(err => console.error(err))
}

function displayBook(books){
    const container = document.querySelector('.container')
    container.innerHTML = ""
    

    books.forEach(book => {
        let createBook = document.createElement('div')
        createBook.classList.add('Books')
        createBook.innerHTML = `
    <div>Title: ${book.title}</div>
    <div>Author: ${book.author}</div>
    <div>Genre: ${book.genre}</div>
    <div>Year: ${book.year}</div>
    <div>ISBN: ${book.isbn}</div>
    <button class="deleteBtn">Delete</button>
    <button class="editBtn">Edit</button>
    `
    createBook.querySelector('.deleteBtn').addEventListener('click', ()=>{
        if(confirm("Permanently delete?")){
        deleteBook(book.id)
        }
    })

    createBook.querySelector('.editBtn').addEventListener('click', ()=>{
        
        const newTitle = prompt("Enter new title:", book.title)
        const newAuthor = prompt("Entrer new author:", book.author)

        if(newTitle && newAuthor){
            const updatedData = {
                title: newTitle,
                author: newAuthor,
                genre: book.genre,
                year: book.year,
                isbn: book.isbn
            }
            editBook(book.id , updatedData)
        }

    })

    document.querySelector('.container').appendChild(createBook)
    
    })



document.querySelector('#genreFilter').addEventListener('change', (e)=>{
        genreFilter(e.target.value)
    })


document.querySelector('#authorFilter').addEventListener('input', (e)=>{
    authorFilter(e.target.value)
})

async function deleteBook(id){
    await fetch(`${API_URL}/books/${id}`, {
        method:'DELETE'
    })
        .then(res => {
            if(!res.ok){
                throw new Error("Could not delete from server.")
            }
            return res.json()
        })
        .then(data => {
            console.log("Deleted:", data)
            loadBooks()
        })
        .catch(err => console.error("Delete Error:", err))
}

async function editBook(id, updatedData){
    await fetch(`${API_URL}/book/${id}`, {
        method: "PUT",
        headers: {
            'Content-Type': "application/json"
        },
        body:JSON.stringify(updatedData)
    })
    .then(res => {
        if(!res.ok){
            throw new Error("Could not edit from server.")
        }
        return res.json()
    })
    .then(data =>{
        console.log("Edited:", data)
        loadBooks()
    })
    .catch(err => console.error(err))
}

async function authorFilter(name) {
    await fetch(`${API_URL}/books`)
    .then(res =>{
        if(!res.ok){
            throw new Error('Could not search from server.')
        }
        return res.json()
    })
    .then(data=>{
        const results = data.filter(book =>{
            return book.author.toLowerCase().includes(name.toLowerCase())
        })
    displayBook(results)     
    })
    .catch(err => console.error(err))
}

async function genreFilter(genreSearch) {

       if (!genreSearch){
        loadBooks()
      
    }

    await fetch(`${API_URL}/books`)
    .then(res=>{
        if(!res.ok){
            throw new Error("Search Failed")
        }
        return res.json()
    })
    .then(data =>{

    const results = data.filter(book =>{
        return book.genre.toLowerCase() === genreSearch.toLowerCase()
        
    })
    displayBook(results)
})
}

}


loadBooks()

