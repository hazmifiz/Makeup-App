const { ipcRenderer } = require("electron");

// Parent dic to contain smaller divs (Products in cart)
const cartDiv = document.getElementById("cart");

async function loadCart() { // Function to load cart for cart page display

  // Load cart from JSON
  const cart = await ipcRenderer.invoke("get-cart");

  cartDiv.innerHTML = ""; // To clear previous cart list as to not extend the list

  // Check to display cart information if empty cart 
  if (cart.length === 0) {
    cartDiv.innerHTML = "<p>Cart is empty</p>";
    return;
  }

  let total = 0; // Total initialisation

  cart.forEach(product => {

    // Total calculation (0 if price is null)
    total += parseFloat(product.price || 0) * product.quantity;

    const div = document.createElement("div"); // Creating div element for product display
    div.innerHTML = `
      <a href="${product.product_link}"><img src="${product.image_link}" width="80"></a>
      <h3>${product.name}</h3>
      <p>Price: $${product.price}</p>
      <p>
        Quantity:
        <input type="number" min="1" value="${product.quantity}"> 
      </p>
      <button>Remove</button>
      <hr>
    `; // 

    div.querySelector("input").onchange = async (event) => { // Specific product update event handling
      await ipcRenderer.invoke("update-quantity", {
        id: product.id, // Product to update based on id
        quantity: parseInt(event.target.value) // The new quantity value in the input box (converted to real number)
      });
      loadCart(); // Load updated cart
    };

    div.querySelector("button").onclick = async () => { // Specific product remove event handling
      await ipcRenderer.invoke("remove-from-cart", product.id); // Product to remove from cart based on id
      alert("Removed from cart");
      loadCart(); // Load updated cart
    };

    cartDiv.appendChild(div); // Appending individual product sections to the list
  });

  const totalDiv = document.createElement("h2"); 
  totalDiv.innerText = `Total: $${total.toFixed(2)}`;
  cartDiv.appendChild(totalDiv); // Appending individual product sections to the list
}

// Retrieve and iteratively display
loadCart();