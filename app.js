/* ==========================================================================
   SANDELIA E-COMMERCE PREMIUM - INTERACTIVE LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- STATE MANAGEMENT ---
    let cart = [];

    // --- DOM ELEMENTS ---
    const header = document.getElementById('header');
    const menuHamburger = document.getElementById('menu-hamburger');
    const navMenu = document.getElementById('nav-menu');
    const cartToggle = document.getElementById('cart-toggle');
    const cartClose = document.getElementById('cart-close');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartItemsList = document.getElementById('cart-items-list');
    const cartEmptyState = document.getElementById('cart-empty');
    const cartBadge = document.getElementById('cart-badge');
    const cartSubtotal = document.getElementById('cart-subtotal');
    const cartTotalFinal = document.getElementById('cart-total-final');
    const btnClearCart = document.getElementById('btn-clear-cart');
    const btnCheckout = document.getElementById('btn-checkout');
    const addToCartBtns = document.querySelectorAll('.btn-add-to-cart');
    const newsletterForm = document.getElementById('newsletter-form');

    // --- LOCAL STORAGE SUPPORT ---
    const loadCartFromStorage = () => {
        const storedCart = localStorage.getItem('mamashishi_cart');
        if (storedCart) {
            try {
                cart = JSON.parse(storedCart);
                updateCartUI();
            } catch (e) {
                cart = [];
            }
        }
    };

    const saveCartToStorage = () => {
        localStorage.setItem('mamashishi_cart', JSON.stringify(cart));
    };

    // --- CART LOGIC ---
    
    // Open/Close Cart Drawer
    const openCart = () => {
        cartDrawer.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent body scroll
    };

    const closeCart = () => {
        cartDrawer.classList.remove('active');
        document.body.style.overflow = ''; // Restore body scroll
    };

    cartToggle.addEventListener('click', openCart);
    cartClose.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    // Add Product to Cart
    const addToCart = (id, name, price, image) => {
        const existingItem = cart.find(item => item.id === id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: id,
                name: name,
                price: parseFloat(price),
                image: image,
                quantity: 1
            });
        }
        
        saveCartToStorage();
        updateCartUI();
        
        // Microinteraction: Bounce cart badge
        cartBadge.style.animation = 'none';
        setTimeout(() => {
            cartBadge.style.animation = 'badgePop 0.3s ease';
        }, 10);

        // Open cart drawer for feedback
        openCart();
    };

    // Remove Item from Cart
    const removeFromCart = (id) => {
        cart = cart.filter(item => item.id !== id);
        saveCartToStorage();
        updateCartUI();
    };

    // Update Quantity
    const updateQuantity = (id, change) => {
        const item = cart.find(item => item.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                removeFromCart(id);
            } else {
                saveCartToStorage();
                updateCartUI();
            }
        }
    };

    // Clear Cart
    const clearCart = () => {
        cart = [];
        saveCartToStorage();
        updateCartUI();
    };

    btnClearCart.addEventListener('click', clearCart);

    // Update UI Elements
    const updateCartUI = () => {
        // Clear previous list
        cartItemsList.innerHTML = '';
        
        if (cart.length === 0) {
            // Show empty state, hide footer
            cartEmptyState.style.display = 'flex';
            cartItemsList.style.display = 'none';
            document.getElementById('cart-footer').style.display = 'none';
            cartBadge.textContent = '0';
            return;
        }

        // Hide empty state, show content
        cartEmptyState.style.display = 'none';
        cartItemsList.style.display = 'flex';
        document.getElementById('cart-footer').style.display = 'block';

        let totalItems = 0;
        let subtotal = 0;

        cart.forEach(item => {
            totalItems += item.quantity;
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;

            const cartItemHTML = `
                <div class="cart-item" data-id="${item.id}">
                    <div class="cart-item-img-wrapper">
                        <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                    </div>
                    <div class="cart-item-details">
                        <h4 class="cart-item-name">${item.name}</h4>
                        <span class="cart-item-price">S/ ${item.price.toFixed(2)}</span>
                    </div>
                    <div class="cart-item-quantity-control">
                        <button class="qty-btn qty-minus" data-id="${item.id}">-</button>
                        <span class="qty-val">${item.quantity}</span>
                        <button class="qty-btn qty-plus" data-id="${item.id}">+</button>
                    </div>
                    <button class="cart-item-remove-btn" data-id="${item.id}" aria-label="Eliminar producto">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                    </button>
                </div>
            `;
            cartItemsList.insertAdjacentHTML('beforeend', cartItemHTML);
        });

        // Set totals
        cartBadge.textContent = totalItems;
        cartSubtotal.textContent = `S/ ${subtotal.toFixed(2)}`;
        cartTotalFinal.textContent = `S/ ${subtotal.toFixed(2)}`;

        // Re-attach event listeners to list controls
        attachCartItemEventListeners();
    };

    const attachCartItemEventListeners = () => {
        // Minus Buttons
        document.querySelectorAll('.qty-minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                updateQuantity(id, -1);
            });
        });

        // Plus Buttons
        document.querySelectorAll('.qty-plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                updateQuantity(id, 1);
            });
        });

        // Remove Buttons
        document.querySelectorAll('.cart-item-remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Handle click on icon path
                const button = e.target.closest('.cart-item-remove-btn');
                const id = button.getAttribute('data-id');
                removeFromCart(id);
            });
        });
    };

    // WhatsApp Order Compilation
    const sendWhatsAppOrder = () => {
        if (cart.length === 0) return;

        let message = '¡Hola Mamá Shishi! 🍦 Me gustaría realizar un pedido de yogurt artesanal. Aquí están los detalles:\n\n';
        let subtotal = 0;

        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            message += `${index + 1}. *${item.name}* (x${item.quantity}) - S/ ${itemTotal.toFixed(2)}\n`;
        });

        message += `\n*Total estimado:* S/ ${subtotal.toFixed(2)}\n`;
        message += '*Envío:* ¡Gratis!\n\n';
        message += 'Por favor, confírmenme la disponibilidad y los medios de pago. ¡Muchas gracias!';

        const encodedMessage = encodeURIComponent(message);
        // Phone number matching the reference screenshot (+51 987 654 321)
        const phoneNumber = '51987654321'; 
        const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
        
        window.open(whatsappURL, '_blank');
    };

    btnCheckout.addEventListener('click', sendWhatsAppOrder);

    // Attach listener to individual product buy buttons
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = btn.getAttribute('data-price');
            const image = btn.getAttribute('data-image');
            addToCart(id, name, price, image);
        });
    });


    // --- HEADER SCROLL ACTION ---
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', handleScroll);


    // --- MOBILE NAVIGATION DRAWER ---
    const toggleMobileMenu = () => {
        menuHamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        // Prevent body scroll when menu is active
        if (navMenu.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    };

    menuHamburger.addEventListener('click', toggleMobileMenu);

    // Close mobile menu when nav-link clicked
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            // Remove active classes
            menuHamburger.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
            
            // Set active link class
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });


    // --- SCROLL REVEAL ANIMATION (INTERSECTION OBSERVER) ---
    const revealOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Trigger only once
            }
        });
    }, revealOptions);

    const revealElements = document.querySelectorAll('.scroll-reveal');
    revealElements.forEach(el => revealObserver.observe(el));


    // --- TESTIMONIALS SLIDER INTERACTION ---
    const testimonials = document.querySelectorAll('.testimonial-slider-card');
    const btnPrev = document.getElementById('prev-testimonial');
    const btnNext = document.getElementById('next-testimonial');
    let currentSlide = 0;

    const showSlide = (index) => {
        testimonials.forEach(t => t.classList.remove('active-slide'));
        
        currentSlide = index;
        if (currentSlide < 0) currentSlide = testimonials.length - 1;
        if (currentSlide >= testimonials.length) currentSlide = 0;
        
        testimonials[currentSlide].classList.add('active-slide');
    };

    if (btnPrev && btnNext && testimonials.length > 0) {
        btnPrev.addEventListener('click', () => {
            showSlide(currentSlide - 1);
        });
        btnNext.addEventListener('click', () => {
            showSlide(currentSlide + 1);
        });
        
        // Initialize first slide
        showSlide(0);
    }

    // --- NEWSLETTER SUBMISSION FEEDBACK ---
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = newsletterForm.querySelector('input[type="email"]');
            const userEmail = emailInput.value;
            
            // Premium feedback toast (mock)
            alert(`¡Gracias por unirte al Club Mamá Shishi! Enviamos un correo de bienvenida a: ${userEmail}`);
            emailInput.value = '';
        });
    }

    // --- INITIALIZATION ---
    loadCartFromStorage();
    handleScroll(); // Check if page already scrolled on load
});
