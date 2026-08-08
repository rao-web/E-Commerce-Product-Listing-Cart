const Products = document.querySelector("#products");
const Category = document.querySelector("#category");
const Search = document.querySelector("#search");
const ResultCount = document.querySelector("#result-count");
const CartCount = document.querySelector("#cart-count");

const cartItems = document.querySelector("#cart-items");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cartTotal = document.querySelector("#cart-total");
const drawerBody = document.querySelector("#drawer-body");
const checkoutBtn = document.querySelector("#checkout-btn");

let cart = []; 
let data = [];

fetch("https://fakestoreapi.com/products")
    .then(response => response.json())
    .then(products => {
        data = products;
        renderProducts();
    })
    .catch(error => {
        console.error("Error:", error);
        ResultCount.textContent = "Couldn't load products";
    });

function getFilteredProducts() {
    const selectedCategory = Category.value.toLowerCase();
    const searchTerm = Search.value.trim().toLowerCase();

    return data.filter(product => {
        const matchesCategory =
            selectedCategory === "all" ||
            product.category.toLowerCase() === selectedCategory;

        const matchesSearch =
            searchTerm === "" ||
            product.title.toLowerCase().includes(searchTerm);

        return matchesCategory && matchesSearch;
    });
}

function renderProducts() {
    const filtered = getFilteredProducts();
    let html = "";

    filtered.forEach(product => {
        html += `
            <article class="card">
                <div class="card-media">
                    <span class="card-tag"></span>
                    <img src="${product.image}" alt="${product.title}">
                </div>
                <div class="perforation"></div>
                <div class="card-body">
                    <h3 class="card-title">${product.title}</h3>
                    <span class="card-category">${product.category}</span>
                    <div class="card-footer">
                        <span class="price">${product.price}</span>
                        <button class="add-btn" data-id="${product.id}">
                            Add to cart
                        </button>
                    </div>
                </div>
            </article>
        `;
    });

    Products.innerHTML = html || `<p class="grid-message">No products match your search.</p>`;

    ResultCount.textContent = `${filtered.length} product${filtered.length === 1 ? "" : "s"}`;
}

Category.addEventListener("change", renderProducts);
Search.addEventListener("input", renderProducts);

Products.addEventListener("click", (e) => {
    const button = e.target.closest(".add-btn");
    if (!button) return;

    const productId = button.dataset.id;
    const product = data.find(item => item.id == productId);
    if (!product) return;

    addToCart(product);

    button.classList.add("added");
    button.textContent = "Added ✓";
    setTimeout(() => {
        button.classList.remove("added");
        button.textContent = "Add to cart";
    }, 900);
});

function addToCart(product) {
    const existing = cart.find(entry => entry.product.id === product.id);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ product, qty: 1 });
    }

    showCart();
}

function changeQty(productId, delta) {
    const entry = cart.find(e => e.product.id == productId);
    if (!entry) return;

    entry.qty += delta;

    if (entry.qty <= 0) {
        removeFromCart(productId);
    } else {
        showCart();
    }
}

function removeFromCart(productId) {
    cart = cart.filter(entry => entry.product.id != productId);
    showCart();
}

cartItems.addEventListener("click", (e) => {
    const qtyBtn = e.target.closest(".qty-btn");
    const removeBtn = e.target.closest(".remove-btn");

    if (qtyBtn) {
        const delta = qtyBtn.dataset.action === "increase" ? 1 : -1;
        changeQty(qtyBtn.dataset.id, delta);
        return;
    }

    if (removeBtn) {
        removeFromCart(removeBtn.dataset.id);
    }
});

function showCart() {
    cartItems.innerHTML = "";
    let total = 0;
    let itemCount = 0;

    cart.forEach(({ product, qty }) => {
        const lineTotal = product.price * qty;
        total += lineTotal;
        itemCount += qty;
        cartItems.innerHTML += `
            <li class="cart-item">
                <div class="cart-thumb">
                    <img src="${product.image}" alt="${product.title}">
                </div>
                <div class="cart-info">
                    <h3>${product.title}</h3>
                    <span class="cart-cat">${product.category}</span>
                    <div class="qty-row">
                        <button class="qty-btn" data-id="${product.id}" data-action="decrease" aria-label="Decrease quantity">−</button>
                        <span class="qty-value">${qty}</span>
                        <button class="qty-btn" data-id="${product.id}" data-action="increase" aria-label="Increase quantity">+</button>
                    </div>
                    <button class="remove-btn" data-id="${product.id}">Remove</button>
                </div>
                <span class="cart-line-total">${lineTotal.toFixed(2)}</span>
            </li>
        `;
    });

    cartSubtotal.textContent = total.toFixed(2);
    cartTotal.textContent = total.toFixed(2);
    CartCount.textContent = itemCount;

    const isEmpty = cart.length === 0;
    drawerBody.classList.toggle("has-items", !isEmpty);
    drawerBody.classList.toggle("is-empty", isEmpty);

    checkoutBtn.disabled = isEmpty;
}
showCart();

checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) return;
    alert("Checkout is not implemented yet — this is just a demo cart.");
});
