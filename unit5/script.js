let books = [];

let addBooksection = document.querySelector(".add-book-section");
let toggleFormBtn = document.getElementById("toggle-form");
let typeSelect = document.getElementById("type");
let ebookDetails = document.getElementById("ebook-details");
let bookForm = document.getElementById("book-form");
let titleInput = document.getElementById("title");
let authorInput = document.getElementById("author");
let fileSizeInput=document.getElementById("file-size");



//book class
class Book {
  constructor(title, author) {
    this.title = title;
    this.author = author;
    this.id = Date.now();
    this.type = "physical";
    this.available = true;
    this.borrower = null;
  }
  getHTML() {
    let bookcard = document.createElement("div");
    bookcard.classList.add("book-card");
    bookcard.setAttribute("data-id", this.id);

    let bookTitle = document.createElement("h3");
    bookTitle.className="book-title";
    bookTitle.textContent = this.title;

    let bookAuthor = document.createElement("div");
    bookAuthor.className="book-meta";
    bookAuthor.textContent = this.author;
    // Inside Book.getHTML()
const statusClass = this.available ? "available" : "borrowed";
bookcard.classList.add("book-card", statusClass);


    let bookStatus = document.createElement("div");
    bookStatus.className="book-meta";
    if (this.available) {
      bookStatus.textContent = "status: Available";
    } else {
      bookStatus.textContent = `status: Borrowed by ${this.borrower}`;
    }

    let actionsDiv = document.createElement("div");
    actionsDiv.className = "book-actions";

    let borrowBtn = document.createElement("button");
    if (this.available) {
      borrowBtn.className = "btn btn-borrow";
      borrowBtn.textContent = "Borrow";
    } else {
      borrowBtn.className = "btn btn-return";
      borrowBtn.textContent = "Return";
    }

    let removeBtn = document.createElement("button");
    removeBtn.className = "btn btn-remove";
    removeBtn.textContent = "Remove";

    actionsDiv.append(borrowBtn, removeBtn);
    bookcard.append(bookTitle, bookAuthor, bookStatus, actionsDiv);

    return bookcard;
  }

  borrow(name) {
    if(this.available){this.borrower = name;
    this.available = false;}
    
  }

  markReturned(){
    this.borrower=null;
    this.available=true;
  }
}

//ebook class
class Ebook extends Book{
  constructor(title,author,fileSize){
      super(title,author);
      this.type="E-Book";
      this.fileSize=fileSize;
  }
  borrow(name){
    this.borrower=name;
  }
  markReturned(){
    this.borrower=null;
  }

  getHTML(){
    let statusText;

if (this.borrower) {
  statusText = `Borrowed by ${this.borrower}`;
} else {
  statusText = "Available (Digital)";
}

let actionBtn = document.createElement("button");

  let btnClass = this.borrower ? "btn-return" : "btn-download";
  let btnText = this.borrower ? "Return" : "Download";

const bookcard = document.createElement("div");
    bookcard.classList.add("book-card", "ebook");
    bookcard.setAttribute("data-id", this.id);

    bookcard.innerHTML = `
      <h3 class="book-title">${this.title} <span class="badge">E-Book</span></h3>
      <div class="book-meta">${this.author}</div>
      <div class="book-meta">File Size: ${this.fileSize}</div>
      <div class="book-meta">${statusText}</div>
      <div class="book-actions">
       <button class="btn ${btnClass}">${btnText}</button>
        <button class="btn btn-remove">Remove</button>
      </div>`;

      return bookcard;
  }
}

// display books
function displayBooks() {
  let bookList = document.getElementById("book-list");
  bookList.innerHTML = "";

  if (books.length === 0) {
    bookList.textContent = "No Books Found";
    return;
  }
  books.forEach((book) => {
    const bookcard = book.getHTML();
    bookList.appendChild(bookcard);
  });
  //borrow books button
  document.querySelectorAll(".btn-borrow").forEach((button) => {
    button.addEventListener("click", () => {
      let bookId = button.closest(".book-card").getAttribute("data-id");

      let name = prompt("enter name:");

      if (name) {
        borrowBooks(bookId, name);
      }
    });
  });
  //return book button
 document.querySelectorAll(".btn-return").forEach((button) => {
        button.addEventListener("click", () => {
            let bookId = button.closest(".book-card").getAttribute("data-id");
            returnBooks(bookId);
        });
    });
  // Remove Buttons
  document.querySelectorAll(".btn-remove").forEach(btn => {
    btn.addEventListener("click", () => {
      const bookId = btn.closest(".book-card").getAttribute("data-id");
      removeBooks(bookId);
    });
  });
  document.querySelectorAll(".btn-download").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.closest(".book-card").dataset.id;
      const book = findBookById(id);
      alert(`Downloading ${book.title}...`);
    });
  });
}



function findBookById(id) {
  return books.find(book => book.id == id);
}

function borrowBooks(bookId, borrowerName) {
  const book = findBookById(bookId);
  if (book) {
    book.borrow(borrowerName);
    saveBooks();
    displayBooks();
  }
}

function returnBooks(bookId) {
  const book = findBookById(bookId);
  if (book) {
    book.markReturned();
    saveBooks();
    displayBooks();
  }
}

function removeBooks(bookId) {
  if (confirm("Are you sure you want to remove this book?")) {
    books = books.filter(book => book.id != bookId);
    saveBooks();
    displayBooks();
  }
}

// local storage
function saveBooks() {
  localStorage.setItem("booksArray", JSON.stringify(books));
}

function loadBooks() {
  const savedData = localStorage.getItem("booksArray");
  if (!savedData) return [];

  const parsedBooks = JSON.parse(savedData);

  return parsedBooks.map(obj => {
    let book;
    if (obj.type === "E-Book") {
      book = new Ebook(obj.title, obj.author, obj.fileSize);
    } else {
      book = new Book(obj.title, obj.author);
    }


    book.id = obj.id;
    book.available = obj.available !== undefined ? obj.available : true;
    book.borrower = obj.borrower || null;

    return book;
  });
}

//form event listener
toggleFormBtn.addEventListener("click", () => {
  const displayStyle = addBooksection.style.display;
  if (displayStyle === "none" || displayStyle === "") {
    addBooksection.style.display = "block";
    toggleFormBtn.textContent = "Hide Form";
  } else {
    addBooksection.style.display = "none";
    toggleFormBtn.textContent = "Add New Book";
  }
});

typeSelect.addEventListener("change", () => {
  if (typeSelect.value === "E-Book") {
    ebookDetails.style.display = "block";
  } else {
    ebookDetails.style.display = "none";
  }
});

bookForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const author = authorInput.value.trim();
  const type = typeSelect.value;

  if (!title || !author) {
    alert("Title and Author are required!");
    return;
  }

  let newBook;
  if (type === "E-Book") {
    const fileSize = fileSizeInput.value.trim();
    if (!fileSize) {
      alert("Please enter file size for E-Book");
      return;
    }
    newBook = new Ebook(title, author, fileSize);
  } else {
    newBook = new Book(title, author);
  }

  books.push(newBook);
  saveBooks();
  displayBooks();


  bookForm.reset();
  ebookDetails.style.display = "none";
});
function init() {
  books = loadBooks();
  displayBooks();
}

window.addEventListener("load", init);