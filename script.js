document.addEventListener('DOMContentLoaded', () => {
    const productsContainer = document.getElementById('productsContainer');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const searchInput = document.getElementById('searchInput');
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const processPaymentBtn = document.getElementById('processPaymentBtn');

    let vehiclesData = [];
    let cart = [];

    const fetchVehicles = async () => {
        try {
            const response = await fetch('https://raw.githubusercontent.com/JUANCITOPENA/Pagina_Vehiculos_Ventas/refs/heads/main/vehiculos.json');
            if (!response.ok) {
                throw new Error('Error al cargar los datos de los vehículos.');
            }
            vehiclesData = await response.json();

            // De-duplicate vehicles based on model
            const uniqueVehicles = new Map();
            vehiclesData.forEach(vehicle => {
                const key = vehicle.modelo.trim().toLowerCase();
                if (!uniqueVehicles.has(key)) {
                    uniqueVehicles.set(key, vehicle);
                }
            });
            vehiclesData = Array.from(uniqueVehicles.values());


            const rav4 = vehiclesData.find(v => v.modelo === 'Toyota RAV4');
            if (rav4) {
                rav4.imagen = 'https://media.ed.edmunds-media.com/toyota/rav4-hybrid/2025/oem/2025_toyota_rav4-hybrid_4dr-suv_se_fq_oem_1_1600.jpg';
            }

            const sprinter = vehiclesData.find(v => v.modelo.toLowerCase().includes('sprinter'));
            if (sprinter) {
                sprinter.imagen = 'https://www.elpatrontour.com/wp-content/uploads/516-pasajeros-1.jpg';
            }

            const gClass = vehiclesData.find(v => v.modelo.toLowerCase().includes('g-class'));
            if (gClass) {
                gClass.imagen = 'https://vehicle-images.dealerinspire.com/b720-110012062/W1NWM0AB7SX017671/890ec8466ed9b5fbf469a9538fa00628.jpg';
            }

            const sClass = vehiclesData.find(v => v.modelo.toLowerCase().includes('s-class'));
            if (sClass) {
                sClass.imagen = 'https://media.ed.edmunds-media.com/mercedes-benz/s-class/2025/oem/2025_mercedes-benz_s-class_sedan_amg-s-63-e-performance_fq_oem_1_1600.jpg';
            }

            const amgGt = vehiclesData.find(v => v.modelo.toLowerCase().includes('amg gt'));
            if (amgGt) {
                amgGt.imagen = 'https://wieck-mbusa-production.s3.amazonaws.com/photos/5490f6d098096fdb20f708a9632ff04b95787725/preview-928x522.jpg';
            }

            const isC = vehiclesData.find(v => v.modelo.toLowerCase().includes('is c'));
            if (isC) {
                isC.imagen = 'https://media.ed.edmunds-media.com/lexus/is-250-c/2010/oem/2010_lexus_is-250-c_convertible_base_fq_oem_2_1600.jpg';
            }

            displayVehicles(vehiclesData);
        } catch (error) {
            productsContainer.innerHTML = `<p class="text-danger">${error.message}</p>`;
        } finally {
            loadingSpinner.style.display = 'none';
        }
    };

    const displayVehicles = (vehicles) => {
        productsContainer.innerHTML = '';
        vehicles.forEach(vehicle => {
            const card = document.createElement('div');
            card.className = 'col-md-4 col-sm-6 mb-4';
            card.innerHTML = `
                <div class="card h-100">
                    <img src="${vehicle.imagen}" class="card-img-top" alt="${vehicle.modelo}" loading="lazy" onerror="this.onerror=null;this.src='https://via.placeholder.com/400x300.png?text=Imagen+no+disponible';">
                    <div class="card-body">
                        <h5 class="card-title">${vehicle.modelo}</h5>
                        <p class="card-text">${vehicle.categoria}</p>
                        <p class="card-text">Tipo: ${vehicle.tipo.replace(/\uD83D[\uDE80-\uDEFF]/g, '')}</p>
                        <p class="card-text"><strong>Precio:</strong> ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(vehicle.precio_venta)}</p>
                    </div>
                    <div class="card-footer">
                        <button class="btn btn-primary w-100 addToCartBtn" data-codigo="${vehicle.codigo}">Añadir al Carrito</button>
                    </div>
                </div>
            `;
            productsContainer.appendChild(card);
        });
        addAddToCartListeners();
    };

    const addAddToCartListeners = () => {
        const addToCartButtons = document.querySelectorAll('.addToCartBtn');
        addToCartButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const codigo = parseInt(e.target.dataset.codigo);
                const vehicle = vehiclesData.find(v => v.codigo === codigo);
                showQuantityModal(vehicle);
            });
        });
    };

    const showQuantityModal = (vehicle) => {
        const quantityModal = new bootstrap.Modal(document.getElementById('quantityModal'));
        const quantityInput = document.getElementById('quantityInput');
        quantityInput.value = 1;
        const addToCartBtn = document.getElementById('addToCartBtn');
        
        const addClickHandler = () => {
            const quantity = parseInt(quantityInput.value);
            if (quantity > 0) {
                addItemToCart(vehicle, quantity);
                quantityModal.hide();
            }
            addToCartBtn.removeEventListener('click', addClickHandler);
        };
        
        addToCartBtn.addEventListener('click', addClickHandler);
        quantityModal.show();
    };

    const addItemToCart = (vehicle, quantity) => {
        const existingItem = cart.find(item => item.codigo === vehicle.codigo);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({ ...vehicle, quantity });
        }
        updateCartUI();
    };

    const updateCartUI = () => {
        cartItems.innerHTML = '';
        let total = 0;
        let totalItems = 0;
        cart.forEach(item => {
            const subtotal = item.precio_venta * item.quantity;
            total += subtotal;
            totalItems += item.quantity;
            const cartItem = document.createElement('div');
            cartItem.className = 'd-flex justify-content-between align-items-center mb-2';
            cartItem.innerHTML = `
                <div>
                    <img src="${item.imagen}" alt="${item.marca}" style="width: 50px; height: 50px; object-fit: cover; margin-right: 10px;">
                    <span>${item.marca} ${item.modelo}</span>
                </div>
                <span>${item.quantity} x ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.precio_venta)}</span>
                <strong>${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(subtotal)}</strong>
            `;
            cartItems.appendChild(cartItem);
        });
        cartTotal.textContent = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total);
        cartCount.textContent = totalItems;
    };

    const filterVehicles = () => {
        const searchTerm = searchInput.value.toLowerCase();
        const filteredVehicles = vehiclesData.filter(vehicle => 
            vehicle.marca.toLowerCase().includes(searchTerm) ||
            vehicle.modelo.toLowerCase().includes(searchTerm) ||
            vehicle.categoria.toLowerCase().includes(searchTerm)
        );
        displayVehicles(filteredVehicles);
    };

    searchInput.addEventListener('input', filterVehicles);

    checkoutBtn.addEventListener('click', () => {
        const cartModal = bootstrap.Modal.getInstance(document.getElementById('cartModal'));
        cartModal.hide();
        const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
        paymentModal.show();
    });

    processPaymentBtn.addEventListener('click', () => {
        alert('¡Pago exitoso!');
        generateInvoice();
        cart = [];
        updateCartUI();
        const paymentModal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
        paymentModal.hide();
    });

    const generateInvoice = () => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        doc.text("Factura de Compra - GarageOnline", 20, 20);
        doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 20, 30);
        
        let y = 40;
        cart.forEach(item => {
            const subtotal = item.precio_venta * item.quantity;
            doc.text(`${item.marca} ${item.modelo} - ${item.quantity} x ${item.precio_venta} = ${subtotal}`, 20, y);
            y += 10;
        });

        const total = cart.reduce((acc, item) => acc + (item.precio_venta * item.quantity), 0);
        doc.text(`Total: ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total)}`, 20, y + 10);
        
        doc.save("factura-garageonline.pdf");
    };

    fetchVehicles();

    const darkModeToggle = document.getElementById('darkModeToggle');

    const enableDarkMode = () => {
        document.body.classList.add('dark-mode');
        localStorage.setItem('darkMode', 'enabled');
    };

    const disableDarkMode = () => {
        document.body.classList.remove('dark-mode');
        localStorage.setItem('darkMode', 'disabled');
    };

    if (localStorage.getItem('darkMode') === 'enabled') {
        enableDarkMode();
        darkModeToggle.checked = true;
    }

    darkModeToggle.addEventListener('change', () => {
        if (darkModeToggle.checked) {
            enableDarkMode();
        } else {
            disableDarkMode();
        }
    });
});
