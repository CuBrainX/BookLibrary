const express = require("express")
const app = express()
const port = 2000
app.use(express.json())
const { Op } = require('sequelize');
const {Sequelize, DataTypes} = require("sequelize")
const sequelize = new Sequelize({
    dialect: "sqlite",
    storage: "./database.sqlite"
})

const Book = sequelize.define("Book", {
    title: DataTypes.STRING,
    genre: DataTypes.STRING,
    author: DataTypes.STRING,
    year: DataTypes.INTEGER,
    isbn: DataTypes.STRING,
})

sequelize.sync()



app.get("/books", async (req,res)=>{

    const where = {}

    if (req.query.genre){
        where.genre = req.query.genre
    }

    if(req.query.author){
        where.author = {
            [Op.like]: "%" + req.query.author + "%"
        }
    }

    const books = await Book.findAll({where})
    res.json(books)
})  



app.get("/books/:id", async(req,res)=>{
    const book = await Book.findByPk(req.params.id)

    if(!book){
        return res.status(404).json({error: "Book not found"})
    }

    res.json(book)
})

app.post("/books", async(req,res)=>{

    let errors = []

    //title
    if(!(req.body.title) || (req.body.title).trim()=== "" ){
        errors.push({field: "title", error: "Title is required."})
        
        // return res.status(400).json({error: "title is required"})
    }

    if(req.body.title){
    if((req.body.title).length <2){
        errors.push({field: "title", error: "Title is too short."})
        }

    if((req.body.title).length > 200){
        errors.push({field: "title", error: "Title is too long."})
        }}


        //genre
        if(req.body.genre === ""){
          errors.push({field: "genre", error: "Genre is required."})  
    }

     allowedGenres = [
        "Fiction", 
        "Sci-Fi", 
        "Fantasy", 
        "Mystery", 
        "Biography", 
        "Non-Fiction",
        "Other"]

        if(req.body.genre){
    if(!allowedGenres.includes(req.body.genre)){      
        errors.push({field:"genre", error:"Invalid Genre."})
    }
}
    
    //Author
    if(req.body.author === ""){
        errors.push({field: "auhtor", error: "Author is required."})
    }

     if((req.body.author).length <2){

        errors.push({field: "auhtor", error: "Shaould have minimum of 2 characters."})
    }


        //isbn
    if((req.body.isbn).isNaN){
        errors.push({field: "isbn", error: "Only numbers allowed."})
    }

    if((req.body.isbn).length <13){
        errors.push({field: "isbn", error: "Must contain 13 digits."})
    }


    if(errors.length > 0){
        console.log("Validation failed, stopping save.")
       return res.status(400).json({error: errors}) 
    }

    
    try{
        const newBook = await Book.create({
        title: req.body.title,
        author: req.body.author,
        genre: req.body.genre,
        year: req.body.year,
        isbn: req.body.isbn
    })
      res.status(201).json(newBook)  
    } catch(err){
        console.error(err)
       res.status(400).json({error: "A server error occured."})
    }
  
})

app.put("/book/:id", async(req,res)=>{
    const book = await Book.findByPk(req.params.id)

    if(!book){
        return res.status(404).json({error: "Book not found"})
     }
        let errors = []

    //title
    if(!(req.body.title) || (req.body.title).trim()=== "" ){
        errors.push({field: "title", error: "Title is required."})
        
        // return res.status(400).json({error: "title is required"})
    }

    if(req.body.title){
    if((req.body.title).length <2){
        errors.push({field: "title", error: "Title is too short."})
        }

    if((req.body.title).length > 200){
        errors.push({field: "title", error: "Title is too long."})
        }}


        //genre
        if(req.body.genre === ""){
          errors.push({field: "genre", error: "Genre is required."})  
    }

     allowedGenres = [
        "Fiction", 
        "Sci-Fi", 
        "Fantasy", 
        "Mystery", 
        "Biography", 
        "Non-Fiction",
        "Other"]

        if(req.body.genre){
    if(!allowedGenres.includes(req.body.genre)){      
        errors.push({field:"genre", error:"Invalid Genre."})
    }
}
    
    //Author
    if(req.body.author === ""){
        errors.push({field: "auhtor", error: "Author is required."})
    }

     if((req.body.author).length <2){

        errors.push({field: "auhtor", error: "Shaould have minimum of 2 characters."})
    }


        //isbn
    if(isNaN(req.body.isbn)){
        errors.push({field: "isbn", error: "Only numbers allowed."})
    }

    if((req.body.isbn).length <13){
        errors.push({field: "isbn", error: "Must contain 13 digits."})
    }


    if(errors.length > 0){
        console.log("Validation failed, stopping save.")
       return res.status(400).json({error: errors}) 
    }

  
    
    try{
        await book.update({
        title: req.body.title,
        author: req.body.author,
        genre: req.body.genre,
        year: req.body.year,
        isbn: req.body.isbn
    })
      res.json(book)
    } catch(err){
        console.error(err)
       res.status(500).json({error: "A server error occured."})
    }

    
})

app.delete("/books/:id", async(req,res)=>{
    const book = await Book.findByPk(req.params.id)

    if(!book){
        return res.status(404).json({error: "Book not found"})
    }
    await book.destroy()
    res.status(204).send()
})

app.listen(port, ()=>{
    console.log(`Running on port ${port}`)
})