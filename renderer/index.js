const { ipcRenderer } = require("electron");

// URL Permanent Initialization
const API_URL = "http://makeup-api.herokuapp.com/api/v1/products.json";
const productsDiv = document.getElementById("products"); // Parent div to contain smaller divs (Products)

// function to load products from API
async function loadProducts(filter = "") { // filter = "" default parameter = 'empty string' to avoid undefined crash

  // URL initialization for easier calling later and modification if filtered
  let url = API_URL; 
  if (filter) { // Checking if filter is submitted by end user
    url += `?brand=${filter}`; //  Append filter to url
  }

  // Comment for waiting for loading
  productsDiv.innerHTML = `
    <div class="loading-state" style="grid-column: 1 / -1; text-align: center; padding: 50px;">
      <h2>Finding the best makeup for you...</h2>
      <p>Please wait a moment.</p>
    </div>
  `;

  fetch(url)
    .then(response => response.json())
    .then(products => {

    // To clear previous product list as to not extend the list
    productsDiv.innerHTML = ""; 

    // Displaying only 20 products iteratively to avoid indefinite loading on Home
    products.slice(0, 20).forEach(product => {

      const div = document.createElement("div");
      div.className = "product-card"; // For styling

      div.innerHTML = `
        <img src="${product.image_link}" width="100">
        <h3>${product.name}</h3>
        <p>Brand: ${product.brand}</p>
        <p>Price: $${product.price || '0.00'}</p>
        <a href="${product.product_link}">More Details</a>
        <p>Rating: ${product.rating || 'N/A'}</p>
        <button onclick="alert('working')">Add to Cart</button>
        <hr>
      `;

      div.querySelector("button").onclick = async () => { // Specific product create event handling
        await ipcRenderer.invoke("add-to-cart", product); // Passes product to add to cart
        alert("Added to cart");
      };

      productsDiv.appendChild(div); // Appending individual product sections to the list
    });
  });
}

// Adding Event to Filter Button 
filterBtn.addEventListener('click', () => {
  const brand = document.getElementById("brandInput").value; // brand to filter by
  loadProducts(brand);
});

// Adding Event to Cart Button
cartBtn.addEventListener('click', () => {
  ipcRenderer.send("open-cart");
});

// Retrieve and iteratively display
loadProducts();