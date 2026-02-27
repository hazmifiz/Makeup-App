const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

const filePath = path.join(__dirname, "data", "cart.json");

let cart = [];

// Load cart from JSON file 
function loadCart() {
  if (fs.existsSync(filePath)) {
    cart = JSON.parse(fs.readFileSync(filePath));
  } else {
    fs.writeFileSync(filePath, JSON.stringify([]));
    cart = [];
  }
}

// Save cart to JSON file
function saveCart() {
  fs.writeFileSync(filePath, JSON.stringify(cart, null, 2));
}

function createMainWindow() { // Function for creating the Main window
  const mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile("renderer/index.html");
}

function createCartWindow() { // Function for creating the Cart window
  const cartWindow = new BrowserWindow({
    width: 900,
    height: 650,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  cartWindow.loadFile("renderer/cart.html");
}


app.whenReady().then(() => {

  loadCart(); // LoadCart first so cart page does not produce an error
  createMainWindow();

  // Add to cart
  ipcMain.handle("add-to-cart", (event, product) => {

    const existing = cart.find(p => p.id === product.id);

    // Checking if item is already in cart 
    if (existing) {
      existing.quantity++; // Add to quantity
    } else {
      product.quantity = 1;
      cart.push(product); // Append product to cart
    }

    saveCart(); // Saves new cart (updates cart.JSON) 
    return cart;
  });

  // Retrieve from cart.JSON (loadCart Function)
  ipcMain.handle("get-cart", () => cart);


  // Delete of products in cart
  ipcMain.handle("remove-from-cart", (event, id) => {
    cart = cart.filter(product => product.id !== id); // Creates new list and deletes passed id
    saveCart(); // Saves new cart (updates cart.JSON) 
    return cart;
  });

  // Editing of product quantity in cart
  ipcMain.handle("update-quantity", (event, { id, quantity }) => {
    const item = cart.find(product => product.id === id); // Find product based on id passed
    if (item) item.quantity = quantity; // If item exists, the quantity is updated to the new quantity
    saveCart(); // Saves new cart (updates cart.JSON) 
    return cart;
  });

  // Opening Cart Page/Window Handler
  ipcMain.on("open-cart", () => {
    createCartWindow();
  });

});     