import { fetchRooms, createBooking } from "../api.js";

export function renderRoomsPage(container, state = {}) {
    container.innerHTML = `
        <div class="main-content">
            <div class="section-container">
                <div class="section-header">
                    <span class="section-subtitle">Luxurious Sanctuaries</span>
                    <h1 class="section-title">Our Rooms & Cottages</h1>
                    <p style="color: var(--color-text-muted); max-width: 600px; margin: 1rem auto 0 auto;">
                        Each room is designed with traditional Himalayan cedar-wood craftsmanship, offering panoramic vistas of the sacred peaks and modern premium comforts.
                    </p>
                </div>

                <!-- Live Search Widget -->
                <div class="glass-panel" style="padding: 2rem; margin-bottom: 4rem;" id="rooms-search-panel">
                    <h3 style="margin-bottom: 1.5rem; font-family: var(--font-body); font-size: 1.25rem;">Check Availability & Dynamic Rates</h3>
                    <form class="search-form" id="rooms-search-form">
                        <div class="form-group">
                            <label for="search-checkin">Check-In Date</label>
                            <input type="date" id="search-checkin" class="form-control" required min="${new Date().toISOString().split('T')[0]}">
                        </div>
                        <div class="form-group">
                            <label for="search-checkout">Check-Out Date</label>
                            <input type="date" id="search-checkout" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label for="search-guests">Guests</label>
                            <select id="search-guests" class="form-control">
                                <option value="1">1 Adult</option>
                                <option value="2">2 Adults</option>
                                <option value="3">3 Guests</option>
                                <option value="4">4 Guests</option>
                            </select>
                        </div>
                        <button type="submit" class="btn-primary" id="search-btn" style="width: 100%; height: 46px; margin-bottom: 2px;">Check Rates</button>
                    </form>
                </div>

                <!-- Rooms List -->
                <div class="rooms-grid" id="rooms-list-container">
                    <div class="loader-container">
                        <div class="shanti-spinner"></div>
                        <p>Scanning room availability...</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Booking Modal -->
        <div class="booking-modal-overlay hidden" id="booking-modal">
            <div class="glass-panel booking-modal-content">
                <button class="modal-close" id="modal-close-btn">&times;</button>
                <div id="modal-step-form">
                    <h2 class="modal-heading" id="modal-room-name">Book Kinner Kailash Suite</h2>
                    <p class="modal-subheading" id="modal-stay-dates">Dates: Aug 15, 2026 - Aug 20, 2026 (5 Nights)</p>
                    
                    <form id="booking-submission-form" style="margin-top: 1.5rem;">
                        <div class="form-group">
                            <label for="guest-name">Full Name</label>
                            <input type="text" id="guest-name" class="form-control" placeholder="Aarav Sharma" required>
                        </div>
                        <div class="form-group">
                            <label for="guest-email">Email Address</label>
                            <input type="email" id="guest-email" class="form-control" placeholder="aarav@example.com" required>
                        </div>
                        <div class="form-group">
                            <label for="guest-phone">Phone Number</label>
                            <input type="tel" id="guest-phone" class="form-control" placeholder="+91 98765 43210" required>
                        </div>
                        <div class="form-group">
                            <label for="special-requests">Special Requests / Meal Preferences</label>
                            <textarea id="special-requests" class="form-control" rows="3" placeholder="Let us know if you require tax pickup from Reckong Peo, extra heaters, or local food options..."></textarea>
                        </div>
                        
                        <div class="modal-pricing-box glass-panel" style="padding: 1rem; margin: 1.5rem 0; background: rgba(0,0,0,0.2);">
                            <div style="display: flex; justify-content: space-between; font-size: 0.9rem; color: var(--color-text-muted);">
                                <span>Calculated stay rate:</span>
                                <span id="modal-stay-price-breakdown">₹7,500 x 5 nights</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 1.2rem; margin-top: 0.5rem; color: var(--accent-cyan);">
                                <span>Grand Total (GST Incl.):</span>
                                <span id="modal-grand-total">₹37,500</span>
                            </div>
                        </div>

                        <button type="submit" class="btn-primary" style="width: 100%; font-size: 1.1rem; padding: 1rem;">
                            Proceed to Premium Payment
                        </button>
                    </form>
                </div>

                <!-- Simulated Payment Step -->
                <div id="modal-step-payment" class="hidden" style="padding: 1rem 0;">
                    <h3 style="font-family: var(--font-body); text-align: center; color: var(--accent-cyan); margin-bottom: 1.5rem;">Secure Payment Gateway</h3>
                    
                    <div style="display: flex; gap: 0.5rem; justify-content: center; margin-bottom: 1.5rem;">
                        <button type="button" class="btn-primary" id="pay-tab-card" style="padding: 0.5rem 1rem; font-size: 0.85rem;">💳 Card Checkout</button>
                        <button type="button" class="btn-secondary" id="pay-tab-upi" style="padding: 0.5rem 1rem; font-size: 0.85rem;">📱 UPI QR Scan</button>
                    </div>

                    <!-- Card Form -->
                    <div id="payment-card-box">
                        <form id="card-gate-form">
                            <div class="form-group">
                                <label>Cardholder Name</label>
                                <input type="text" id="card-holder" class="form-control" placeholder="Aarav Sharma" required>
                            </div>
                            <div class="form-group">
                                <label>Credit Card Number</label>
                                <input type="text" id="card-number" class="form-control" placeholder="4111 2222 3333 4444" maxlength="19" required>
                            </div>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                                <div class="form-group">
                                    <label>Expiry (MM/YY)</label>
                                    <input type="text" id="card-expiry" class="form-control" placeholder="12/28" maxlength="5" required>
                                </div>
                                <div class="form-group">
                                    <label>Security Code (CVV)</label>
                                    <input type="password" id="card-cvv" class="form-control" placeholder="•••" maxlength="3" required>
                                </div>
                            </div>
                            <button type="submit" class="btn-primary" style="width: 100%; margin-top: 1rem;" id="card-pay-btn">Pay securely</button>
                        </form>
                    </div>

                    <!-- UPI Box -->
                    <div id="payment-upi-box" class="hidden" style="text-align: center; padding: 1rem;">
                        <div style="width: 160px; height: 160px; margin: 0 auto; background: white; padding: 10px; border-radius: 8px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(0,0,0,0.15);">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
                                <path d="M10,10 h30 v30 h-30 z M20,20 h10 v10 h-10 z M60,10 h30 v30 h-30 z M70,20 h10 v10 h-10 z M10,60 h30 v30 h-30 z M20,70 h10 v10 h-10 z M50,50 h10 v10 h-10 z M60,60 h10 v10 h-10 z M70,50 h10 v10 h-10 z M80,60 h10 v10 h-10 z M50,70 h10 v10 h-10 z M70,70 h10 v10 h-10 z M60,80 h10 v10 h-10 z M80,80 h10 v10 h-10 z" fill="#0A1128"/>
                            </svg>
                        </div>
                        <p style="font-size: 0.85rem; color: var(--color-text-muted); margin-top: 1rem; line-height: 1.4;">Scan this UPI QR using Google Pay, PhonePe, Paytm, or BHIM to proceed with direct verification.</p>
                        <p style="font-size: 1.1rem; font-weight: 700; color: var(--accent-amber); margin-top: 0.5rem;" id="upi-modal-total">Total: ₹37,500</p>
                        <button type="button" class="btn-primary" id="upi-confirm-btn" style="width: 100%; margin-top: 1.5rem;">Done Scanning & Paid</button>
                    </div>

                    <!-- Processing loading state -->
                    <div id="payment-loading-box" class="hidden" style="text-align: center; padding: 2rem 0;">
                        <div class="shanti-spinner" style="margin: 0 auto 2rem auto; width: 60px; height: 60px;"></div>
                        <h4 style="font-family: var(--font-heading);">Verifying Ledger Records...</h4>
                        <p style="color: var(--color-text-muted); font-size: 0.85rem; margin-top: 0.5rem;">Authorizing secure settlement token via Stripe/Razorpay abstraction layers...</p>
                    </div>
                </div>

                <!-- Success Confirmation Step -->
                <div id="modal-step-success" class="hidden" style="text-align: center; padding: 1.5rem 0;">
                    <div style="font-size: 4rem; color: var(--accent-green); margin-bottom: 1rem;">✨</div>
                    <h2 style="font-family: var(--font-heading); color: var(--accent-green);">Booking Confirmed!</h2>
                    <p style="color: var(--color-text-muted); margin-top: 0.5rem;">Your stay voucher has been processed and sent to your email.</p>
                    
                    <div class="glass-panel" style="margin: 2rem 0; padding: 1.5rem; text-align: left; font-size: 0.95rem; background: rgba(0,229,255,0.03);">
                        <p><strong>Booking ID:</strong> <span id="success-booking-id" style="color: var(--accent-cyan); font-weight: 700;">SHANTI-X839</span></p>
                        <p><strong>Room:</strong> <span id="success-room-name">Kinner Kailash Suite</span></p>
                        <p><strong>Check-In:</strong> <span id="success-check-in">2026-08-15</span></p>
                        <p><strong>Check-Out:</strong> <span id="success-check-out">2026-08-20</span></p>
                        <p><strong>Total Paid:</strong> <span id="success-price" style="color: var(--accent-amber); font-weight: 700;">₹37,500</span></p>
                    </div>
                    
                    <p style="font-size: 0.85rem; color: var(--color-text-muted); margin-bottom: 2rem;">
                        We look forward to hosting you in Kalpa. A home host will contact you shortly to coordinate arrivals.
                    </p>
                    
                    <button class="btn-primary" id="success-done-btn" style="width: 100%;">
                        Return to Homepage
                    </button>
                </div>
            </div>
        </div>

        <style>
            /* Modal Styles */
            .booking-modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(3, 7, 18, 0.85);
                z-index: 2000;
                display: flex;
                align-items: center;
                justify-content: center;
                backdrop-filter: blur(8px);
                transition: var(--transition-smooth);
            }
            .booking-modal-overlay.hidden {
                opacity: 0;
                pointer-events: none;
            }
            .booking-modal-content {
                width: 90%;
                max-width: 580px;
                padding: 2.5rem;
                position: relative;
                max-height: 90vh;
                overflow-y: auto;
            }
            .modal-close {
                position: absolute;
                top: 1rem;
                right: 1.5rem;
                background: none;
                border: none;
                font-size: 2rem;
                color: var(--color-text-muted);
                cursor: pointer;
            }
            .modal-close:hover {
                color: var(--accent-magenta);
            }
            .modal-heading {
                font-size: 1.8rem;
                margin-bottom: 0.25rem;
            }
            .modal-subheading {
                font-size: 0.9rem;
                color: var(--color-text-muted);
            }
        </style>
    `;

    // Core variables
    const checkinInput = document.getElementById("search-checkin");
    const checkoutInput = document.getElementById("search-checkout");
    const guestsSelect = document.getElementById("search-guests");
    const searchForm = document.getElementById("rooms-search-form");
    const roomsList = document.getElementById("rooms-list-container");
    
    const modal = document.getElementById("booking-modal");
    const closeBtn = document.getElementById("modal-close-btn");
    const bookingForm = document.getElementById("booking-submission-form");
    const stepForm = document.getElementById("modal-step-form");
    const stepPayment = document.getElementById("modal-step-payment");
    const stepSuccess = document.getElementById("modal-step-success");
    const successDoneBtn = document.getElementById("success-done-btn");

    let currentSelectedRoom = null;
    let searchParams = {
        checkIn: state.checkIn || "",
        checkOut: state.checkOut || "",
        guests: state.guests || 1
    };

    // Pre-populate search params if provided
    if (searchParams.checkIn) {
        checkinInput.value = searchParams.checkIn;
        checkoutInput.min = searchParams.checkIn;
    }
    if (searchParams.checkOut) {
        checkoutInput.value = searchParams.checkOut;
    }
    if (searchParams.guests) {
        guestsSelect.value = searchParams.guests;
    }

    // Min check-out restriction
    checkinInput.addEventListener("change", (e) => {
        const checkinVal = e.target.value;
        if (checkinVal) {
            const minCheckout = new Date(checkinVal);
            minCheckout.setDate(minCheckout.getDate() + 1);
            checkoutInput.min = minCheckout.toISOString().split("T")[0];
            if (checkoutInput.value && checkoutInput.value < checkoutInput.min) {
                checkoutInput.value = checkoutInput.min;
            }
        }
    });

    // Make calendar open when clicking anywhere on the date inputs
    checkinInput.addEventListener("click", () => {
        try {
            checkinInput.showPicker();
        } catch (err) {
            console.warn("Date picker trigger failed:", err);
        }
    });
    checkoutInput.addEventListener("click", () => {
        try {
            checkoutInput.showPicker();
        } catch (err) {
            console.warn("Date picker trigger failed:", err);
        }
    });

    // Load rooms
    async function loadRoomsList() {
        roomsList.innerHTML = `
            <div class="loader-container">
                <div class="shanti-spinner"></div>
                <p>Scanning room availability...</p>
            </div>
        `;
        try {
            const rooms = await fetchRooms(searchParams.checkIn, searchParams.checkOut);
            
            if (rooms.length === 0) {
                roomsList.innerHTML = `<p style="text-align: center; color: var(--color-text-muted);">No rooms found.</p>`;
                return;
            }

            roomsList.innerHTML = rooms.map(room => {
                const totalNights = searchParams.checkIn && searchParams.checkOut ? 
                    Math.ceil((new Date(searchParams.checkOut) - new Date(searchParams.checkIn)) / (1000 * 60 * 60 * 24)) : 0;
                
                const showPrice = totalNights > 0 ? room.calculated_price : room.base_price;
                const priceLabel = totalNights > 0 ? `Total for ${totalNights} Nights` : "Base Rate / Night";
                
                const isBtnDisabled = !room.available;
                const btnText = room.available ? (totalNights > 0 ? "Reserve Now" : "Check Rates") : "Unavailable";
                
            const FALLBACK_ROOM_PHOTOS = [
                "/images/kailash_suite_1.svg",
                "/images/kailash_suite_2.svg",
                "/images/mountain_view_1.svg",
                "/images/family_room_1.svg"
            ];

            function resolveImageSrc(src, defaultIdx = 0) {
                if (!src) return FALLBACK_ROOM_PHOTOS[defaultIdx % FALLBACK_ROOM_PHOTOS.length];
                if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) return src;
                if (src.startsWith("/images/") || src.startsWith("images/")) {
                    return src.startsWith("/") ? src : "/" + src;
                }
                return FALLBACK_ROOM_PHOTOS[defaultIdx % FALLBACK_ROOM_PHOTOS.length];
            }

            roomsList.innerHTML = rooms.map((room, roomIdx) => {
                const totalNights = searchParams.checkIn && searchParams.checkOut ? 
                    Math.ceil((new Date(searchParams.checkOut) - new Date(searchParams.checkIn)) / (1000 * 60 * 60 * 24)) : 0;
                
                const showPrice = totalNights > 0 ? room.calculated_price : room.base_price;
                const priceLabel = totalNights > 0 ? `Total for ${totalNights} Nights` : "Base Rate / Night";
                
                const isBtnDisabled = !room.available;
                const btnText = room.available ? (totalNights > 0 ? "Reserve Now" : "Check Rates") : "Unavailable";
                
                let rawImages = (room.images && room.images.length > 0) ? room.images : [];
                let roomImages = rawImages.map((img, i) => resolveImageSrc(img, roomIdx + i));
                if (roomImages.length < 2) {
                    roomImages = [
                        resolveImageSrc(rawImages[0], roomIdx),
                        FALLBACK_ROOM_PHOTOS[(roomIdx + 1) % FALLBACK_ROOM_PHOTOS.length],
                        FALLBACK_ROOM_PHOTOS[(roomIdx + 2) % FALLBACK_ROOM_PHOTOS.length]
                    ];
                }

                return `
                    <div class="glass-panel glass-panel-hover room-card" id="card-${room.id}">
                        <div class="room-image-wrapper" style="position:relative; height: 240px; overflow:hidden; border-radius: 12px 12px 0 0;">
                            <div class="room-card-carousel" style="width:100%; height:100%;">
                                ${roomImages.map((imgUrl, idx) => `
                                    <img src="${imgUrl}" 
                                         alt="${room.name} Photo ${idx+1}" 
                                         class="room-carousel-img ${idx === 0 ? '' : 'hidden'}" 
                                         data-idx="${idx}"
                                         style="width:100%; height:100%; object-fit:cover; position:absolute; top:0; left:0; transition:opacity 0.5s ease-in-out;"
                                         onerror="this.src='${FALLBACK_ROOM_PHOTOS[idx % FALLBACK_ROOM_PHOTOS.length]}'">
                                `).join("")}
                            </div>
                            
                            <button class="carousel-nav-btn prev-btn" style="position:absolute; left:10px; top:50%; transform:translateY(-50%); background:rgba(0,0,0,0.65); color:white; border:none; border-radius:50%; width:34px; height:34px; cursor:pointer; z-index:5; display:flex; align-items:center; justify-content:center; font-size:1.1rem;">❮</button>
                            <button class="carousel-nav-btn next-btn" style="position:absolute; right:10px; top:50%; transform:translateY(-50%); background:rgba(0,0,0,0.65); color:white; border:none; border-radius:50%; width:34px; height:34px; cursor:pointer; z-index:5; display:flex; align-items:center; justify-content:center; font-size:1.1rem;">❯</button>
                            
                            <div class="carousel-dots" style="position:absolute; bottom:12px; left:50%; transform:translateX(-50%); display:flex; gap:8px; z-index:5; background:rgba(0,0,0,0.4); padding:4px 10px; border-radius:20px; backdrop-filter:blur(4px);">
                                ${roomImages.map((_, idx) => `<span class="carousel-dot ${idx === 0 ? 'active' : ''}" data-idx="${idx}" style="width:9px; height:9px; border-radius:50%; background:${idx === 0 ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.6)'}; display:inline-block; cursor:pointer; transition:all 0.3s ease;"></span>`).join("")}
                            </div>
                            
                            <span class="room-badge" style="z-index:6; position:absolute; top:12px; right:12px;">${room.view_type}</span>
                        </div>
                        <div class="room-info">
                            <h3 class="room-card-title">${room.name}</h3>
                            <div class="room-meta">
                                <span>👤 Up to ${room.capacity} Guests</span>
                                <span>🛏️ ${room.bed_type}</span>
                            </div>
                            <p class="room-desc">${room.description}</p>
                            <div class="room-amenities-tags">
                                ${room.amenities.map(a => `<span class="amenity-tag">${a}</span>`).join("")}
                            </div>
                            <div class="room-footer">
                                <div class="room-price-info">
                                    <span class="price-label">${priceLabel}</span>
                                    <span class="price-amount">₹${showPrice.toLocaleString("en-IN")}</span>
                                </div>
                                <button class="btn-primary select-room-btn" 
                                    data-id="${room.id}" 
                                    data-name="${room.name}"
                                    data-price="${room.calculated_price}" 
                                    data-base="${room.base_price}"
                                    ${isBtnDisabled ? 'disabled style="background: rgba(255,255,255,0.05); cursor: not-allowed; box-shadow:none; color: var(--color-text-muted); border: 1px solid var(--glass-border);"' : ''}>
                                    ${btnText}
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join("");

            // Attach interactive & auto-sliding carousel handlers to room cards
            document.querySelectorAll(".room-card").forEach(card => {
                const prevBtn = card.querySelector(".prev-btn");
                const nextBtn = card.querySelector(".next-btn");
                const imgs = card.querySelectorAll(".room-carousel-img");
                const dots = card.querySelectorAll(".carousel-dot");
                if (imgs.length < 2) return;

                let currentIdx = 0;
                let autoSlideTimer = null;

                function showSlide(idx) {
                    if (idx < 0) idx = imgs.length - 1;
                    if (idx >= imgs.length) idx = 0;
                    currentIdx = idx;

                    imgs.forEach((img, i) => {
                        if (i === currentIdx) {
                            img.classList.remove("hidden");
                            img.style.opacity = "1";
                        } else {
                            img.classList.add("hidden");
                            img.style.opacity = "0";
                        }
                    });

                    dots.forEach((dot, i) => {
                        dot.style.background = i === currentIdx ? "var(--accent-cyan)" : "rgba(255,255,255,0.6)";
                        dot.style.transform = i === currentIdx ? "scale(1.25)" : "scale(1)";
                    });
                }

                function startAutoSlide() {
                    stopAutoSlide();
                    autoSlideTimer = setInterval(() => {
                        showSlide(currentIdx + 1);
                    }, 3500);
                }

                function stopAutoSlide() {
                    if (autoSlideTimer) clearInterval(autoSlideTimer);
                }

                if (prevBtn) {
                    prevBtn.addEventListener("click", (e) => {
                        e.stopPropagation();
                        showSlide(currentIdx - 1);
                        startAutoSlide();
                    });
                }

                if (nextBtn) {
                    nextBtn.addEventListener("click", (e) => {
                        e.stopPropagation();
                        showSlide(currentIdx + 1);
                        startAutoSlide();
                    });
                }

                dots.forEach((dot, dIdx) => {
                    dot.addEventListener("click", (e) => {
                        e.stopPropagation();
                        showSlide(dIdx);
                        startAutoSlide();
                    });
                });

                // Auto-play on mount, pause on mouse enter, resume on mouse leave
                card.addEventListener("mouseenter", stopAutoSlide);
                card.addEventListener("mouseleave", startAutoSlide);
                startAutoSlide();
            });

            // Attach event listeners to buttons
            document.querySelectorAll(".select-room-btn").forEach(btn => {
                btn.addEventListener("click", (e) => {
                    const roomId = btn.getAttribute("data-id");
                    const roomName = btn.getAttribute("data-name");
                    const calcPrice = parseInt(btn.getAttribute("data-price"));
                    const basePrice = parseInt(btn.getAttribute("data-base"));
                    
                    if (!searchParams.checkIn || !searchParams.checkOut) {
                        // If no dates, scroll back to search panel and highlight inputs
                        document.getElementById("rooms-search-panel").scrollIntoView({ behavior: "smooth" });
                        checkinInput.focus();
                        return;
                    }
                    
                    currentSelectedRoom = { id: roomId, name: roomName, calculated_price: calcPrice, base_price: basePrice };
                    openBookingModal();
                });
            });

        } catch (err) {
            roomsList.innerHTML = `<p style="color: var(--accent-magenta); text-align: center;">Error loading room list: ${err.message}</p>`;
        }
    }

    // Trigger initial load
    loadRoomsList();

    // Handle search form
    searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        searchParams.checkIn = checkinInput.value;
        searchParams.checkOut = checkoutInput.value;
        searchParams.guests = parseInt(guestsSelect.value);
        loadRoomsList();
    });

    // Modal Control functions
    function openBookingModal() {
        if (!currentSelectedRoom) return;
        
        const totalNights = Math.ceil((new Date(searchParams.checkOut) - new Date(searchParams.checkIn)) / (1000 * 60 * 60 * 24));
        
        document.getElementById("modal-room-name").innerText = `Book ${currentSelectedRoom.name}`;
        
        const dateOptions = { month: 'short', day: 'numeric', year: 'numeric' };
        const formattedIn = new Date(searchParams.checkIn).toLocaleDateString("en-US", dateOptions);
        const formattedOut = new Date(searchParams.checkOut).toLocaleDateString("en-US", dateOptions);
        
        document.getElementById("modal-stay-dates").innerText = `Dates: ${formattedIn} - ${formattedOut} (${totalNights} ${totalNights === 1 ? 'Night' : 'Nights'})`;
        
        const nightRate = Math.round(currentSelectedRoom.calculated_price / totalNights);
        document.getElementById("modal-stay-price-breakdown").innerText = `₹${nightRate.toLocaleString("en-IN")} x ${totalNights} nights`;
        document.getElementById("modal-grand-total").innerText = `₹${currentSelectedRoom.calculated_price.toLocaleString("en-IN")}`;
        
        // Show step-1, hide others
        stepForm.classList.remove("hidden");
        stepPayment.classList.add("hidden");
        stepSuccess.classList.add("hidden");
        
        modal.classList.remove("hidden");
    }

    function closeModal() {
        modal.classList.add("hidden");
    }

    closeBtn.addEventListener("click", closeModal);
    window.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });

    // Tab bindings inside payment gateway
    const payTabCard = document.getElementById("pay-tab-card");
    const payTabUpi = document.getElementById("pay-tab-upi");
    const payCardBox = document.getElementById("payment-card-box");
    const payUpiBox = document.getElementById("payment-upi-box");
    const payLoadingBox = document.getElementById("payment-loading-box");
    const upiConfirmBtn = document.getElementById("upi-confirm-btn");
    const cardGateForm = document.getElementById("card-gate-form");

    payTabCard.addEventListener("click", () => {
        payTabCard.className = "btn-primary";
        payTabUpi.className = "btn-secondary";
        payCardBox.classList.remove("hidden");
        payUpiBox.classList.add("hidden");
    });

    payTabUpi.addEventListener("click", () => {
        payTabCard.className = "btn-secondary";
        payTabUpi.className = "btn-primary";
        payCardBox.classList.add("hidden");
        payUpiBox.classList.remove("hidden");
    });

    let currentGuestDetails = {};

    // Handle Booking Form submission (Step 1 -> Step 2)
    bookingForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        currentGuestDetails = {
            guestName: document.getElementById("guest-name").value,
            guestEmail: document.getElementById("guest-email").value,
            guestPhone: document.getElementById("guest-phone").value,
            specialRequests: document.getElementById("special-requests").value
        };
        
        // Show payment screen options
        stepForm.classList.add("hidden");
        stepPayment.classList.remove("hidden");
        
        // Render exact price targets
        document.getElementById("card-pay-btn").innerText = `Pay ₹${currentSelectedRoom.calculated_price.toLocaleString("en-IN")} securely`;
        document.getElementById("upi-modal-total").innerText = `Total: ₹${currentSelectedRoom.calculated_price.toLocaleString("en-IN")}`;
        
        // Default views
        payCardBox.classList.remove("hidden");
        payUpiBox.classList.add("hidden");
        payLoadingBox.classList.add("hidden");
        payTabCard.className = "btn-primary";
        payTabUpi.className = "btn-secondary";
    });

    // Handle final transaction triggers (Card or UPI)
    cardGateForm.addEventListener("submit", (e) => {
        e.preventDefault();
        triggerFinalCheckout();
    });

    upiConfirmBtn.addEventListener("click", () => {
        triggerFinalCheckout();
    });

    function triggerFinalCheckout() {
        // Toggle loading skeleton
        payCardBox.classList.add("hidden");
        payUpiBox.classList.add("hidden");
        payLoadingBox.classList.remove("hidden");

        setTimeout(async () => {
            try {
                const booking = await createBooking({
                    room_id: currentSelectedRoom.id,
                    guest_name: currentGuestDetails.guestName,
                    guest_email: currentGuestDetails.guestEmail,
                    guest_phone: currentGuestDetails.guestPhone,
                    check_in: searchParams.checkIn,
                    check_out: searchParams.checkOut,
                    total_price: currentSelectedRoom.calculated_price,
                    special_requests: currentGuestDetails.specialRequests
                });
                
                // Show Digital stay invoice voucher details
                document.getElementById("success-booking-id").innerText = booking.id;
                document.getElementById("success-room-name").innerText = currentSelectedRoom.name;
                
                const dateOptions = { month: 'short', day: 'numeric', year: 'numeric' };
                document.getElementById("success-check-in").innerText = new Date(booking.check_in).toLocaleDateString("en-US", dateOptions);
                document.getElementById("success-check-out").innerText = new Date(booking.check_out).toLocaleDateString("en-US", dateOptions);
                document.getElementById("success-price").innerText = `₹${booking.total_price.toLocaleString("en-IN")}`;
                
                stepPayment.classList.add("hidden");
                stepSuccess.classList.remove("hidden");
                
            } catch (err) {
                alert(`Reservation settlement failed: ${err.message}`);
                payLoadingBox.classList.add("hidden");
                payCardBox.classList.remove("hidden");
            }
        }, 2500);
    }

    // Done redirect
    successDoneBtn.addEventListener("click", () => {
        closeModal();
        window.history.pushState({}, "", "/");
        // Dispatch popstate event to trigger router reload
        window.dispatchEvent(new Event("popstate"));
    });
}
