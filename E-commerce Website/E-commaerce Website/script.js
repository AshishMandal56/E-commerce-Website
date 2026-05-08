// Global variables
let currentSlide = 0;
let slides = document.querySelectorAll('.slide');
let users = JSON.parse(localStorage.getItem('users')) || [
    { id: 1, name: 'Demo User', email: 'demo@example.com', password: 'demo123' }
];
let products = JSON.parse(localStorage.getItem('products')) || [
    { id: 1, name: 'Wireless Headphones', price: 99.99, image: 'image(4).webp', description: 'High-quality wireless headphones with noise cancellation' },
    { id: 2, name: 'Smart Watch', price: 199.99, image: 'watch1.jpg', description: 'Fitness tracking smartwatch with heart rate monitor' },
    { id: 3, name: 'Laptop Stand', price: 49.99, image: 'laptop-stand-96949611553662.jpg', description: 'Adjustable aluminum laptop stand for better ergonomics' },
    { id: 4, name: 'Bluetooth Speaker', price: 79.99, image:'images (3).jpg', description: 'Portable waterproof Bluetooth speaker' },
    { id: 5, name: 'Gaming Mouse', price: 59.99, image: 'gaming mouse.webp', description: 'RGB gaming mouse with programmable buttons' },
    { id: 6, name: 'Phone Case', price: 29.99, image: 'phone case.jpg', description: 'Protective phone case with card holder' },
    { id: 7, name: 'K.G.F Chapter 2 Mug', price: 17.99, image:'ChatGPT Image Jan 30, 2026, 12_05_33 PM.png', description: 'Feel the power of Rocky Bhai with this epic K.G.F Chapter 2 mug.' },
    { id: 8, name: 'Rocky Bhai T-Shirt', price: 39.99, image: 'Copilot_20260130_121456.png', description: 'Unleash Rocky Bhai energy in everyday wear.' },
    { id: 9, name: 'jawan', price: 36.99, image: 'Copilot_20260130_121658.png', description: 'Premium streetwear with fearless attitude.' },
];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let orders = JSON.parse(localStorage.getItem('orders')) || [];

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    showSlides();
    loadProducts();
    updateCartCount();
    checkLoginStatus();
});

// Carousel functions
function showSlides() {
    slides.forEach((slide, index) => {
        slide.classList.remove('active');
        if (index === currentSlide) {
            slide.classList.add('active');
        }
    });
}

function nextSlide() {
    currentSlide = (currentSlide + 1) % slides.length;
    showSlides();
}

function prevSlide() {
    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
    showSlides();
}

// Auto slide
setInterval(nextSlide, 5000);

// Modal functions
function showLogin() {
    document.getElementById('login-modal').style.display = 'block';
}

function showSignup() {
    document.getElementById('signup-modal').style.display = 'block';
}

function showAddProduct() {
    document.getElementById('add-product-modal').style.display = 'block';
}

function showCart() {
    loadCart();
    document.getElementById('cart-modal').style.display = 'block';
}

function showOrderList() {
    if (!currentUser) {
        alert('Please login to view your orders!');
        showLogin();
        return;
    }
    loadOrderList();
    document.getElementById('order-list-modal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Auth functions
document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        checkLoginStatus();
        closeModal('login-modal');
        alert('Login successful! Welcome back!');
    } else {
        alert('Invalid credentials!\n\nDemo Login:\nEmail: demo@example.com\nPassword: demo123');
    }
});

document.getElementById('signup-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        alert('User with this email already exists!');
        return;
    }
    
    // Create new user
    const newUser = { id: Date.now(), name, email, password };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Auto login after signup
    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    checkLoginStatus();
    closeModal('signup-modal');
    alert('Sign up successful! Welcome!');
});

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    checkLoginStatus();
}

function checkLoginStatus() {
    const authLinks = document.getElementById('auth-links');
    const userInfo = document.getElementById('user-info');
    const userName = document.getElementById('user-name');
    if (currentUser) {
        authLinks.style.display = 'none';
        userInfo.style.display = 'flex';
        userName.textContent = currentUser.name;
    } else {
        authLinks.style.display = 'flex';
        userInfo.style.display = 'none';
    }
}

// Product functions
function loadProducts() {
    const productGrid = document.getElementById('product-grid');
    productGrid.innerHTML = '';
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="price">$${product.price}</p>
                <p>${product.description}</p>
                <button class="add-to-cart" onclick="addToCart(${product.id})">Add to Cart</button>
            </div>
        `;
        productGrid.appendChild(productCard);
    });
}

document.getElementById('add-product-form').addEventListener('submit', function(e) {
    e.preventDefault();
    if (!currentUser) {
        alert('Please login to add products!');
        return;
    }
    const name = document.getElementById('product-name').value;
    const price = parseFloat(document.getElementById('product-price').value);
    const image = document.getElementById('product-image').value;
    const description = document.getElementById('product-description').value;
    const newProduct = { id: Date.now(), name, price, image, description };
    products.push(newProduct);
    localStorage.setItem('products', JSON.stringify(products));
    loadProducts();
    closeModal('add-product-modal');
    document.getElementById('add-product-form').reset();
});

// Cart functions
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
        cartItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    alert('Product added to cart!');
}

function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
}

function loadCart() {
    const cartItems = document.getElementById('cart-items');
    cartItems.innerHTML = '';
    if (cart.length === 0) {
        cartItems.innerHTML = '<p>Your cart is empty.</p>';
        document.getElementById('cart-summary').style.display = 'none';
        document.getElementById('order-form').style.display = 'none';
        document.getElementById('checkout-btn').style.display = 'none';
        return;
    }

    document.getElementById('cart-summary').style.display = 'block';
    document.getElementById('order-form').style.display = 'block';
    document.getElementById('checkout-btn').style.display = 'block';

    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="item-details">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p class="item-price">$${item.price.toFixed(2)}</p>
                </div>
            </div>
            <div class="quantity-controls">
                <button class="qty-btn" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="qty-btn" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
            </div>
            <div class="item-total">
                <p>$${(item.price * item.quantity).toFixed(2)}</p>
                <button class="remove-item" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });

    calculateTotals();
}

function updateQuantity(productId, newQuantity) {
    if (newQuantity <= 0) {
        removeFromCart(productId);
        return;
    }

    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
        cartItem.quantity = newQuantity;
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        loadCart();
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    loadCart();
}

function calculateTotals() {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const tax = subtotal * 0.08;
    const total = subtotal + tax;

    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

function placeOrder() {
    const name = document.getElementById('customer-name').value;
    const email = document.getElementById('customer-email').value;
    const phone = document.getElementById('customer-phone').value;
    const address = document.getElementById('customer-address').value;
    const paymentMethod = document.getElementById('payment-method').value;

    if (!name || !email || !phone || !address) {
        alert('Please fill in all delivery information!');
        return;
    }

    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const order = {
        id: Date.now(),
        customer: { name, email, phone, address },
        items: [...cart],
        paymentMethod,
        total: parseFloat(document.getElementById('total').textContent.replace('$', '')),
        date: new Date().toISOString(),
        status: 'Processing'
    };

    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));

    // Clear cart
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();

    // Clear form
    document.getElementById('customer-name').value = '';
    document.getElementById('customer-email').value = '';
    document.getElementById('customer-phone').value = '';
    document.getElementById('customer-address').value = '';

    closeModal('cart-modal');
    alert(`Order placed successfully! Order ID: ${order.id}\nTotal: $${order.total.toFixed(2)}\nWe'll deliver to: ${address}`);
}

function loadOrderList() {
    const orderList = document.getElementById('order-list');
    orderList.innerHTML = '';

    if (!currentUser) {
        orderList.innerHTML = '<p>Please login to view your orders.</p>';
        return;
    }

    const userOrders = orders.filter(order => order.customer.email === currentUser.email);

    if (userOrders.length === 0) {
        orderList.innerHTML = '<p>You haven\'t placed any orders yet.</p>';
        return;
    }

    userOrders.reverse().forEach(order => {
        const orderCard = document.createElement('div');
        orderCard.className = 'order-card';

        const orderDate = new Date(order.date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const paymentMethodText = {
            'cod': 'Cash on Delivery',
            'card': 'Credit/Debit Card',
            'upi': 'UPI'
        }[order.paymentMethod] || order.paymentMethod;

        orderCard.innerHTML = `
            <div class="order-header">
                <div class="order-info">
                    <h3>Order #${order.id}</h3>
                    <p class="order-date">${orderDate}</p>
                    <p class="order-status status-${order.status.toLowerCase()}">${order.status}</p>
                </div>
                <div class="order-total">
                    <p class="total-amount">$${order.total.toFixed(2)}</p>
                </div>
            </div>
            <div class="order-details">
                <div class="customer-info">
                    <h4>Delivery Details</h4>
                    <p><strong>${order.customer.name}</strong></p>
                    <p>${order.customer.email}</p>
                    <p>${order.customer.phone}</p>
                    <p>${order.customer.address}</p>
                    <p><strong>Payment:</strong> ${paymentMethodText}</p>
                </div>
                <div class="order-items">
                    <h4>Items Ordered</h4>
                    ${order.items.map(item => `
                        <div class="order-item">
                            <img src="${item.image}" alt="${item.name}" class="order-item-image">
                            <div class="order-item-details">
                                <p class="item-name">${item.name}</p>
                                <p class="item-quantity">Qty: ${item.quantity}</p>
                                <p class="item-price">$${item.price.toFixed(2)} each</p>
                            </div>
                            <div class="item-total">
                                <p>$${(item.price * item.quantity).toFixed(2)}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        orderList.appendChild(orderCard);
    });
}