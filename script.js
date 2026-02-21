// ============================================
// TRONIC UGANDA - Main JavaScript File
// Complete functionality for electronics store
// ============================================

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    'use strict';
    
    // ========================================
    // 1. INITIALIZATION & GLOBAL VARIABLES
    // ========================================
    
    // Cart data (stored in localStorage)
    let cart = JSON.parse(localStorage.getItem('tronicCart')) || [];
    
    // DOM Elements
    const cartCountElement = document.getElementById('cart-count');
    const cartTotalElement = document.getElementById('cart-total');
    const searchForm = document.querySelector('.search-box');
    const searchInput = document.querySelector('.search-box input');
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    const backToTopButton = document.getElementById('back-to-top');
    
    // Product data (simulated - in real app, this comes from database)
    const products = [
        { id: 1, name: 'Smart WiFi LED Bulb', price: 45000, category: 'led-bulbs', image: 'bulb.jpg', badge: 'bestseller' },
        { id: 2, name: '8-Outlet Surge Protector', price: 89000, category: 'adaptors', image: 'surge.jpg', badge: 'new' },
        { id: 3, name: 'Portable Bluetooth Speaker', price: 125000, category: 'audio', image: 'speaker.jpg', badge: 'sale' },
        { id: 4, name: 'WiFi Security Camera', price: 210000, category: 'cameras', image: 'camera.jpg', badge: '' },
        { id: 5, name: 'Heavy Duty Extension Cord', price: 35000, category: 'adaptors', image: 'extension.jpg', badge: '' },
        { id: 6, name: 'RGB LED Strip 5m', price: 65000, category: 'led-bulbs', image: 'ledstrip.jpg', badge: 'bestseller' }
    ];
    
    // ========================================
    // 2. CART FUNCTIONALITY
    // ========================================
    
    /**
     * Update cart count display
     */
    function updateCartCount() {
        if (cartCountElement) {
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCountElement.textContent = totalItems;
        }
    }
    
    /**
     * Update cart total display
     */
    function updateCartTotal() {
        if (cartTotalElement) {
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            cartTotalElement.textContent = 'Ush ' + total.toLocaleString();
        }
    }
    
    /**
     * Add item to cart
     * @param {number} productId - Product ID
     * @param {number} quantity - Quantity to add
     */
    function addToCart(productId, quantity = 1) {
        const product = products.find(p => p.id === productId);
        
        if (!product) {
            showNotification('Product not found', 'error');
            return;
        }
        
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
            showNotification(`Added another ${product.name} to cart`, 'success');
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: quantity,
                image: product.image
            });
            showNotification(`${product.name} added to cart`, 'success');
        }
        
        // Save to localStorage
        localStorage.setItem('tronicCart', JSON.stringify(cart));
        
        // Update UI
        updateCartCount();
        updateCartTotal();
        
        // Animate cart icon
        animateCartIcon();
    }
    
    /**
     * Remove item from cart
     * @param {number} productId - Product ID to remove
     */
    function removeFromCart(productId) {
        cart = cart.filter(item => item.id !== productId);
        localStorage.setItem('tronicCart', JSON.stringify(cart));
        updateCartCount();
        updateCartTotal();
        
        // If on cart page, refresh display
        if (window.location.pathname.includes('cart.html')) {
            displayCartItems();
        }
        
        showNotification('Item removed from cart', 'info');
    }
    
    /**
     * Update item quantity in cart
     * @param {number} productId - Product ID
     * @param {number} newQuantity - New quantity
     */
    function updateQuantity(productId, newQuantity) {
        if (newQuantity < 1) {
            removeFromCart(productId);
            return;
        }
        
        const item = cart.find(item => item.id === productId);
        if (item) {
            item.quantity = newQuantity;
            localStorage.setItem('tronicCart', JSON.stringify(cart));
            updateCartCount();
            updateCartTotal();
            
            // If on cart page, update display
            if (window.location.pathname.includes('cart.html')) {
                displayCartItems();
            }
        }
    }
    
    /**
     * Clear entire cart
     */
    function clearCart() {
        cart = [];
        localStorage.setItem('tronicCart', JSON.stringify(cart));
        updateCartCount();
        updateCartTotal();
        
        if (window.location.pathname.includes('cart.html')) {
            displayCartItems();
        }
        
        showNotification('Cart cleared', 'info');
    }
    
    /**
     * Animate cart icon when item added
     */
    function animateCartIcon() {
        const cartIcon = document.querySelector('.cart-badge i');
        if (cartIcon) {
            cartIcon.classList.add('fa-bounce');
            setTimeout(() => {
                cartIcon.classList.remove('fa-bounce');
            }, 500);
        }
    }
    
    // ========================================
    // 3. NOTIFICATION SYSTEM
    // ========================================
    
    /**
     * Show notification message
     * @param {string} message - Message to display
     * @param {string} type - 'success', 'error', 'info', 'warning'
     */
    function showNotification(message, type = 'info') {
        // Check if notification container exists, if not create it
        let container = document.querySelector('.notification-container');
        
        if (!container) {
            container = document.createElement('div');
            container.className = 'notification-container';
            container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 9999;
                display: flex;
                flex-direction: column;
                gap: 10px;
            `;
            document.body.appendChild(container);
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            background: white;
            color: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : type === 'warning' ? '#f59e0b' : '#3b82f6'};
            padding: 1rem 1.5rem;
            border-radius: 50px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            display: flex;
            align-items: center;
            gap: 10px;
            font-weight: 500;
            animation: slideIn 0.3s ease;
            border-left: 4px solid ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : type === 'warning' ? '#f59e0b' : '#3b82f6'};
            min-width: 250px;
        `;
        
        // Add icon based on type
        let icon = '';
        switch(type) {
            case 'success':
                icon = '<i class="fas fa-check-circle" style="font-size: 1.2rem;"></i>';
                break;
            case 'error':
                icon = '<i class="fas fa-exclamation-circle" style="font-size: 1.2rem;"></i>';
                break;
            case 'warning':
                icon = '<i class="fas fa-exclamation-triangle" style="font-size: 1.2rem;"></i>';
                break;
            default:
                icon = '<i class="fas fa-info-circle" style="font-size: 1.2rem;"></i>';
        }
        
        notification.innerHTML = `${icon} <span>${message}</span>`;
        
        // Add to container
        container.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                notification.remove();
                if (container.children.length === 0) {
                    container.remove();
                }
            }, 300);
        }, 3000);
    }
    
    // ========================================
    // 4. SEARCH FUNCTIONALITY
    // ========================================
    
    /**
     * Perform search
     * @param {string} query - Search query
     */
    function performSearch(query) {
        if (!query.trim()) {
            showNotification('Please enter a search term', 'warning');
            return;
        }
        
        // In real app, this would redirect to search results page
        // For demo, we'll filter products and show results
        const results = products.filter(product => 
            product.name.toLowerCase().includes(query.toLowerCase()) ||
            product.category.toLowerCase().includes(query.toLowerCase())
        );
        
        if (results.length > 0) {
            showNotification(`Found ${results.length} products`, 'success');
            // In real app: window.location.href = `/search.html?q=${encodeURIComponent(query)}`;
        } else {
            showNotification('No products found', 'info');
        }
    }
    
    // Search form submission
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const query = searchInput.value.trim();
            performSearch(query);
        });
    }
    
    // Real-time search suggestions (optional)
    if (searchInput) {
        searchInput.addEventListener('input', debounce(function() {
            const query = this.value.trim();
            if (query.length > 2) {
                // In real app: fetch search suggestions
                console.log('Searching for:', query);
            }
        }, 300));
    }
    
    // ========================================
    // 5. MOBILE MENU TOGGLE
    // ========================================
    
    if (mobileMenuToggle && navLinks) {
        mobileMenuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('show');
            this.classList.toggle('active');
            
            // Toggle icon
            const icon = this.querySelector('i');
            if (icon) {
                if (icon.classList.contains('fa-bars')) {
                    icon.classList.remove('fa-bars');
                    icon.classList.add('fa-times');
                } else {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        });
    }
    
    // ========================================
    // 6. PRODUCT CARD INTERACTIONS
    // ========================================
    
    /**
     * Initialize product cards with add to cart buttons
     */
    function initProductCards() {
        const addToCartButtons = document.querySelectorAll('.add-to-cart, .btn-add-cart');
        
        addToCartButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                
                // Get product data from data attributes or parent card
                const productCard = this.closest('.product-card');
                if (!productCard) return;
                
                const productId = parseInt(productCard.dataset.productId) || 
                                 parseInt(this.dataset.productId) || 
                                 Math.floor(Math.random() * 1000); // Fallback for demo
                
                const quantity = parseInt(this.dataset.quantity) || 1;
                
                addToCart(productId, quantity);
            });
        });
    }
    
    // ========================================
    // 7. BACK TO TOP BUTTON
    // ========================================
    
    if (backToTopButton) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 300) {
                backToTopButton.classList.add('show');
            } else {
                backToTopButton.classList.remove('show');
            }
        });
        
        backToTopButton.addEventListener('click', function(e) {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
    
    // ========================================
    // 8. CATEGORY FILTERING
    // ========================================
    
    /**
     * Initialize category filters
     */
    function initCategoryFilters() {
        const categoryItems = document.querySelectorAll('.category-item, .cat-item');
        
        categoryItems.forEach(item => {
            item.addEventListener('click', function(e) {
                e.preventDefault();
                
                const category = this.dataset.category || this.textContent.trim();
                
                // In real app: redirect to category page
                showNotification(`Browsing: ${category}`, 'info');
                
                // Add active class
                categoryItems.forEach(c => c.classList.remove('active'));
                this.classList.add('active');
            });
        });
    }
    
    // ========================================
    // 9. QUICK VIEW MODAL (Optional)
    // ========================================
    
    /**
     * Initialize quick view for products
     */
    function initQuickView() {
        const quickViewButtons = document.querySelectorAll('.quick-view');
        
        quickViewButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                
                const productCard = this.closest('.product-card');
                if (!productCard) return;
                
                const productName = productCard.querySelector('h3')?.textContent || 'Product';
                const productPrice = productCard.querySelector('.product-price')?.textContent || 'Ush 0';
                
                // Create modal
                createQuickViewModal(productName, productPrice);
            });
        });
    }
    
    /**
     * Create quick view modal
     * @param {string} name - Product name
     * @param {string} price - Product price
     */
    function createQuickViewModal(name, price) {
        // Remove existing modal if any
        const existingModal = document.querySelector('.quick-view-modal');
        if (existingModal) existingModal.remove();
        
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'quick-view-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease;
        `;
        
        modal.innerHTML = `
            <div style="
                background: white;
                border-radius: 2rem;
                padding: 2rem;
                max-width: 500px;
                width: 90%;
                max-height: 80vh;
                overflow-y: auto;
                position: relative;
            ">
                <button class="close-modal" style="
                    position: absolute;
                    top: 1rem;
                    right: 1rem;
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    cursor: pointer;
                    color: #666;
                ">&times;</button>
                
                <h2 style="margin-bottom: 1rem;">${name}</h2>
                <p style="font-size: 2rem; color: #1e3a8a; margin-bottom: 1.5rem;">${price}</p>
                
                <div style="margin-bottom: 1.5rem;">
                    <label for="quantity" style="display: block; margin-bottom: 0.5rem;">Quantity:</label>
                    <input type="number" id="quantity" value="1" min="1" style="
                        width: 100px;
                        padding: 0.5rem;
                        border: 2px solid #e2e8f0;
                        border-radius: 10px;
                    ">
                </div>
                
                <button class="add-to-cart-modal" style="
                    background: #1e3a8a;
                    color: white;
                    border: none;
                    padding: 1rem 2rem;
                    border-radius: 40px;
                    font-weight: 600;
                    width: 100%;
                    cursor: pointer;
                    margin-bottom: 1rem;
                ">Add to Cart</button>
                
                <button class="close-modal-secondary" style="
                    background: #f1f5f9;
                    border: none;
                    padding: 0.8rem;
                    border-radius: 40px;
                    width: 100%;
                    cursor: pointer;
                ">Continue Shopping</button>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add event listeners
        modal.querySelector('.close-modal').addEventListener('click', () => modal.remove());
        modal.querySelector('.close-modal-secondary').addEventListener('click', () => modal.remove());
        
        modal.querySelector('.add-to-cart-modal').addEventListener('click', function() {
            const quantity = parseInt(modal.querySelector('#quantity').value) || 1;
            // In real app: add to cart with product ID
            showNotification(`Added ${quantity} item(s) to cart`, 'success');
            modal.remove();
        });
        
        modal.addEventListener('click', function(e) {
            if (e.target === modal) modal.remove();
        });
    }
    
    // ========================================
    // 10. IMAGE GALLERY (for product pages)
    // ========================================
    
    /**
     * Initialize product image gallery
     */
    function initImageGallery() {
        const mainImage = document.querySelector('.main-product-image');
        const thumbnails = document.querySelectorAll('.thumbnail');
        
        if (mainImage && thumbnails.length) {
            thumbnails.forEach(thumb => {
                thumb.addEventListener('click', function() {
                    const imageUrl = this.dataset.image || this.src;
                    
                    // Update main image
                    mainImage.src = imageUrl;
                    
                    // Update active class
                    thumbnails.forEach(t => t.classList.remove('active'));
                    this.classList.add('active');
                });
            });
        }
    }
    
    // ========================================
    // 11. UTILITY FUNCTIONS
    // ========================================
    
    /**
     * Debounce function to limit function calls
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in ms
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func.apply(this, args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    /**
     * Format price as Ush
     * @param {number} price - Price to format
     */
    function formatPrice(price) {
        return 'Ush ' + price.toLocaleString();
    }
    
    /**
     * Initialize all components
     */
    function init() {
        updateCartCount();
        updateCartTotal();
        initProductCards();
        initCategoryFilters();
        initQuickView();
        initImageGallery();
        
        // Add animation keyframes
        addAnimationStyles();
    }
    
    /**
     * Add animation keyframes to document
     */
    function addAnimationStyles() {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
            
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            .fa-bounce {
                animation: fa-bounce 0.5s ease;
            }
            
            @keyframes fa-bounce {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.2); }
            }
            
            .mobile-menu-toggle {
                display: none;
            }
            
            @media (max-width: 768px) {
                .mobile-menu-toggle {
                    display: block;
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    color: #1e3a8a;
                    cursor: pointer;
                }
                
                .nav-links {
                    display: none;
                    flex-direction: column;
                    width: 100%;
                    background: white;
                    padding: 1rem;
                    border-radius: 1rem;
                    margin-top: 1rem;
                }
                
                .nav-links.show {
                    display: flex;
                }
                
                .nav-links a {
                    width: 100%;
                    text-align: center;
                }
            }
            
            .back-to-top {
                position: fixed;
                bottom: 2rem;
                right: 2rem;
                background: #1e3a8a;
                color: white;
                width: 50px;
                height: 50px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s;
                border: none;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                z-index: 999;
            }
            
            .back-to-top.show {
                opacity: 1;
                visibility: visible;
            }
            
            .back-to-top:hover {
                background: #2563eb;
                transform: translateY(-3px);
            }
            
            .category-item.active {
                background: #1e3a8a;
                color: white;
            }
            
            .category-item.active i {
                color: white;
            }
            
            .thumbnail.active {
                border: 3px solid #1e3a8a;
                opacity: 1;
            }
        `;
        
        document.head.appendChild(style);
    }
    
    // ========================================
    // 12. EVENT LISTENERS FOR DYNAMIC CONTENT
    // ========================================
    
    // Listen for cart updates from other tabs/windows
    window.addEventListener('storage', function(e) {
        if (e.key === 'tronicCart') {
            cart = JSON.parse(e.newValue) || [];
            updateCartCount();
            updateCartTotal();
        }
    });
    
    // Initialize everything
    init();
    
    // ========================================
    // 13. CART PAGE SPECIFIC FUNCTIONS
    // ========================================
    
    /**
     * Display cart items on cart page
     */
    function displayCartItems() {
        const cartContainer = document.querySelector('.cart-items-container');
        if (!cartContainer) return;
        
        if (cart.length === 0) {
            cartContainer.innerHTML = `
                <div style="text-align: center; padding: 3rem;">
                    <i class="fas fa-shopping-cart" style="font-size: 5rem; color: #cbd5e1; margin-bottom: 1rem;"></i>
                    <h3>Your cart is empty</h3>
                    <p style="color: #666; margin: 1rem 0;">Looks like you haven't added anything yet</p>
                    <a href="shop.html" class="back-home" style="display: inline-block;">Continue Shopping</a>
                </div>
            `;
            return;
        }
        
        let html = '<div class="cart-items">';
        let total = 0;
        
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            html += `
                <div class="cart-item" data-id="${item.id}" style="
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    background: white;
                    padding: 1rem;
                    border-radius: 1rem;
                    margin-bottom: 1rem;
                ">
                    <div style="width: 80px; height: 80px; background: #f0f4ff; border-radius: 1rem; display: flex; align-items: center; justify-content: center;">
                        <i class="fas fa-box" style="font-size: 2rem; color: #1e3a8a;"></i>
                    </div>
                    <div style="flex: 1;">
                        <h4 style="margin-bottom: 0.3rem;">${item.name}</h4>
                        <p style="color: #1e3a8a; font-weight: 600;">${formatPrice(item.price)}</p>
                    </div>
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <button class="quantity-btn minus" style="
                            width: 30px;
                            height: 30px;
                            border-radius: 50%;
                            border: 1px solid #e2e8f0;
                            background: white;
                            cursor: pointer;
                        ">-</button>
                        <span style="min-width: 40px; text-align: center;">${item.quantity}</span>
                        <button class="quantity-btn plus" style="
                            width: 30px;
                            height: 30px;
                            border-radius: 50%;
                            border: 1px solid #e2e8f0;
                            background: white;
                            cursor: pointer;
                        ">+</button>
                    </div>
                    <div style="font-weight: 600; min-width: 100px; text-align: right;">
                        ${formatPrice(itemTotal)}
                    </div>
                    <button class="remove-item" style="
                        background: none;
                        border: none;
                        color: #ef4444;
                        cursor: pointer;
                        font-size: 1.2rem;
                    "><i class="fas fa-trash"></i></button>
                </div>
            `;
        });
        
        html += `
            </div>
            <div style="
                background: white;
                padding: 1.5rem;
                border-radius: 1rem;
                margin-top: 1rem;
                display: flex;
                justify-content: space-between;
                align-items: center;
            ">
                <div>
                    <h3>Total: ${formatPrice(total)}</h3>
                    <p style="color: #666;">${cart.length} item(s)</p>
                </div>
                <button class="checkout-btn" style="
                    background: #1e3a8a;
                    color: white;
                    border: none;
                    padding: 1rem 3rem;
                    border-radius: 40px;
                    font-weight: 600;
                    cursor: pointer;
                ">Proceed to Checkout</button>
            </div>
        `;
        
        cartContainer.innerHTML = html;
        
        // Add event listeners for cart item buttons
        document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
            btn.addEventListener('click', function() {
                const cartItem = this.closest('.cart-item');
                const id = parseInt(cartItem.dataset.id);
                const currentItem = cart.find(i => i.id === id);
                if (currentItem) {
                    updateQuantity(id, currentItem.quantity - 1);
                }
            });
        });
        
        document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
            btn.addEventListener('click', function() {
                const cartItem = this.closest('.cart-item');
                const id = parseInt(cartItem.dataset.id);
                const currentItem = cart.find(i => i.id === id);
                if (currentItem) {
                    updateQuantity(id, currentItem.quantity + 1);
                }
            });
        });
        
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', function() {
                const cartItem = this.closest('.cart-item');
                const id = parseInt(cartItem.dataset.id);
                removeFromCart(id);
            });
        });
    }
    
    // Initialize cart page if it exists
    if (document.querySelector('.cart-items-container')) {
        displayCartItems();
    }
    
    // ========================================
    // 14. CHECKOUT FUNCTIONALITY
    // ========================================
    
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            if (cart.length === 0) {
                showNotification('Your cart is empty', 'warning');
                return;
            }
            
            // In real app: redirect to checkout page
            showNotification('Redirecting to checkout...', 'info');
            // window.location.href = 'checkout.html';
        });
    }
    
    // ========================================
    // 15. PRODUCT PAGE QUANTITY SELECTOR
    // ========================================
    
    const quantityInput = document.querySelector('.product-quantity');
    if (quantityInput) {
        const minusBtn = quantityInput.parentElement.querySelector('.quantity-minus');
        const plusBtn = quantityInput.parentElement.querySelector('.quantity-plus');
        const input = quantityInput.querySelector('input');
        
        if (minusBtn && plusBtn && input) {
            minusBtn.addEventListener('click', () => {
                let value = parseInt(input.value) || 1;
                if (value > 1) {
                    input.value = value - 1;
                }
            });
            
            plusBtn.addEventListener('click', () => {
                let value = parseInt(input.value) || 1;
                input.value = value + 1;
            });
        }
    }
    
    console.log('✅ Tronic Uganda JavaScript loaded successfully');
});