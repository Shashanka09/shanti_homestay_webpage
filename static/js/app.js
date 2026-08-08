// Shanti Home Stay SPA Orchestrator
import { 
    fetchTestimonials, createTestimonial, fetchBlogPosts, 
    fetchFAQs, fetchSEOMetadata, fetchNearbyAttractions, fetchRooms 
} from "./api.js?v=6.0";
import { renderRoomsPage } from "./components/rooms.js?v=6.0";
import { renderAdminDashboard } from "./components/dashboard.js?v=6.0";

// Global Application State
const appState = {
    winterMode: false,
    seo: {
        title: "Shanti Home Stay Kalpa - Premium Himalayan Boutique Homestay",
        description: "Experience luxurious comfort, warm local hospitality, organic Kinnauri food, and panoramic views of the Kinner Kailash range at Shanti Home Stay in Kalpa.",
    }
};

// Route definitions & handler
const routes = {
    "/": renderHome,
    "/rooms": (container, queryParams) => renderRoomsPage(container, queryParams),
    "/gallery": renderGallery,
    "/experiences": renderExperiences,
    "/about": renderAbout,
    "/reviews": renderReviews,
    "/blog": renderBlog,
    "/faq": renderFAQ,
    "/contact": renderContact,
    "/admin": renderAdminDashboard
};

// Main Entry Point
document.addEventListener("DOMContentLoaded", () => {
    // 1. Immediate navigation & route rendering (Non-blocking)
    setupNavigation();
    setupWinterMode();
    handleRoute();

    // 2. Background SEO pre-fetch
    fetchSEOMetadata()
        .then(remoteSeo => {
            if (remoteSeo) {
                appState.seo = remoteSeo;
                document.title = remoteSeo.title || document.title;
                const metaDesc = document.querySelector('meta[name="description"]');
                if (metaDesc && remoteSeo.description) metaDesc.setAttribute("content", remoteSeo.description);
            }
        })
        .catch(err => console.warn("SEO background fetch notice:", err));
});

// Client-Side Router
function handleRoute() {
    let rawPath = window.location.pathname.toLowerCase();
    let path = (rawPath.length > 1 && rawPath.endsWith("/")) ? rawPath.slice(0, -1) : rawPath;
    const searchParams = new URLSearchParams(window.location.search);
    
    // Convert searchParams into state dict
    const queryParams = {};
    for (const [key, value] of searchParams.entries()) {
        queryParams[key] = value;
    }

    const appRoot = document.getElementById("app-root");
    if (!appRoot) return;

    try {
        // Find matching view
        const renderFunc = routes[path] || renderNotFound;
        
        // Render page template
        renderFunc(appRoot, queryParams);
        
        // Update nav active styling
        updateNavActiveStates(path);
    } catch (err) {
        console.error("Route rendering error for", path, err);
        renderNotFound(appRoot);
    } finally {
        appRoot.style.opacity = "1";
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

function setupNavigation() {
    // SPA clicks
    document.body.addEventListener("click", (e) => {
        const link = e.target.closest("a");
        if (link) {
            const href = link.getAttribute("href");
            if (href && href.startsWith("/")) {
                e.preventDefault();
                window.history.pushState({}, "", href);
                handleRoute();
            }
        }
    });

    // Back / Forward buttons support
    window.addEventListener("popstate", handleRoute);

    // Responsive Mobile Menu Drawer
    const menuToggle = document.getElementById("menu-toggle");
    const navMenu = document.getElementById("nav-menu");
    
    menuToggle.addEventListener("click", () => {
        navMenu.classList.toggle("open");
        menuToggle.classList.toggle("active");
    });

    // Close mobile menu on click
    navMenu.addEventListener("click", (e) => {
        if (e.target.closest("a") || e.target.closest("button")) {
            navMenu.classList.remove("open");
            menuToggle.classList.remove("active");
        }
    });
}

function updateNavActiveStates(path) {
    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });
    
    let activeId = "link-home";
    if (path === "/rooms") activeId = "link-rooms";
    else if (path === "/gallery") activeId = "link-gallery";
    else if (path === "/experiences") activeId = "link-experiences";
    else if (path === "/about") activeId = "link-about";
    else if (path === "/reviews") activeId = "link-reviews";
    else if (path === "/blog") activeId = "link-blog";
    else if (path === "/faq") activeId = "link-faq";
    else if (path === "/contact") activeId = "link-contact";
    else if (path === "/admin") activeId = "link-admin";

    const activeLink = document.getElementById(activeId);
    if (activeLink) activeLink.classList.add("active");
}

// ----------------- SEASONAL WINTER MODE -----------------
function setupWinterMode() {
    const winterBtn = document.getElementById("winter-mode-btn");
    const snowOverlay = document.getElementById("snow-overlay");
    const btnText = document.getElementById("winter-btn-text");

    winterBtn.addEventListener("click", () => {
        appState.winterMode = !appState.winterMode;
        
        if (appState.winterMode) {
            document.body.classList.add("winter-mode");
            snowOverlay.classList.remove("hidden");
            btnText.innerText = "Cozy Mode";
            winterBtn.style.borderColor = "var(--accent-cyan)";
            startSnowfall();
        } else {
            document.body.classList.remove("winter-mode");
            snowOverlay.classList.add("hidden");
            btnText.innerText = "Winter Mode";
            winterBtn.style.borderColor = "rgba(255,255,255,0.15)";
            stopSnowfall();
        }
    });
}

function startSnowfall() {
    const overlay = document.getElementById("snow-overlay");
    overlay.innerHTML = "";
    const snowCount = 40;
    
    for (let i = 0; i < snowCount; i++) {
        const snowflake = document.createElement("div");
        snowflake.className = "snowflake";
        snowflake.innerHTML = "❄";
        snowflake.style.left = `${Math.random() * 100}vw`;
        snowflake.style.animationDuration = `${Math.random() * 8 + 4}s`; // between 4s and 12s
        snowflake.style.animationDelay = `${Math.random() * 6}s`;
        snowflake.style.opacity = Math.random();
        snowflake.style.fontSize = `${Math.random() * 0.8 + 0.4}em`;
        overlay.appendChild(snowflake);
    }
}

function stopSnowfall() {
    document.getElementById("snow-overlay").innerHTML = "";
}

// ----------------- PAGES RENDER LOGIC -----------------

// 1. Home Page
function renderHome(container) {
    container.innerHTML = `
        <!-- Luxury Hero -->
        <section class="hero-section">
            <div class="hero-content">
                <span class="hero-subtitle">Boutique Himalayan Family Homestay</span>
                <h1 class="hero-title" style="font-family: var(--font-heading);">Where Peace Meets Peak Luxury</h1>
                <p class="hero-description">Experience organic Kinnauri food, high-speed fiber internet, and panoramic views of the sacred Kinner Kailash range from your private cedar-wood balcony.</p>
                <div class="hero-actions">
                    <a href="/rooms" class="btn-primary">Reserve Sanctuary</a>
                    <a href="/experiences" class="btn-secondary">Explore Local Tours</a>
                </div>
            </div>
        </section>

        <!-- Quick Booking Search widget -->
        <div class="section-container" style="margin-top:-60px; position:relative; z-index:90;">
            <div class="glass-panel" style="padding: 2rem;">
                <form class="search-form" id="quick-search-form">
                    <div class="form-group">
                        <label for="home-checkin">Check-In</label>
                        <input type="date" id="home-checkin" class="form-control" required min="${new Date().toISOString().split('T')[0]}">
                    </div>
                    <div class="form-group">
                        <label for="home-checkout">Check-Out</label>
                        <input type="date" id="home-checkout" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label for="home-guests">Guests</label>
                        <select id="home-guests" class="form-control">
                            <option value="1">1 Adult</option>
                            <option value="2">2 Adults</option>
                            <option value="3">3 Guests</option>
                            <option value="4">4 Guests</option>
                        </select>
                    </div>
                    <button type="submit" class="btn-primary" style="width:100%; height:46px; margin-bottom:2px;">Find Rooms</button>
                </form>
            </div>
        </div>

        <!-- Featured Rooms Grid Preview -->
        <section class="section-container">
            <div class="section-header">
                <span class="section-subtitle">Sanctuaries of Serenity</span>
                <h2 class="section-title">Luxurious Guest Accommodations</h2>
            </div>
            
            <div class="rooms-grid" id="home-featured-rooms">
                <!-- Loading skeleton -->
                ${[1,2].map(() => `
                    <div class="glass-panel room-card" style="opacity:0.5;">
                        <div style="width:100%;height:240px;background:linear-gradient(135deg,rgba(255,255,255,0.04),rgba(255,255,255,0.08));border-radius:12px 12px 0 0;animation:pulse 1.4s ease-in-out infinite;"></div>
                        <div class="room-info">
                            <div style="height:1.2rem;background:rgba(255,255,255,0.08);border-radius:6px;margin-bottom:0.75rem;animation:pulse 1.4s ease-in-out infinite;"></div>
                            <div style="height:0.85rem;background:rgba(255,255,255,0.05);border-radius:6px;animation:pulse 1.4s ease-in-out infinite;"></div>
                        </div>
                    </div>
                `).join("")}
            </div>
            <div style="text-align:center; margin-top:2.5rem;">
                <a href="/gallery" class="btn-secondary" style="display:inline-flex; align-items:center; gap:0.5rem; padding:0.8rem 2rem; font-size:1rem; border-color:var(--accent-cyan); color:var(--accent-cyan);">
                    🖼️ View Full Photo Gallery
                </a>
            </div>
        </section>

        <!-- Premium Amenities -->
        <section class="section-container" style="background: linear-gradient(180deg, rgba(255,255,255,0.01) 0%, rgba(255,255,255,0.03) 100%); border: 1px solid var(--glass-border); padding: 4rem 2rem; border-radius: var(--border-radius-lg);">
            <div class="section-header" style="margin-bottom:3rem;">
                <span class="section-subtitle">Comforts of Home</span>
                <h2 class="section-title">Premium Amenities Crafted For You</h2>
            </div>
            
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 2rem; text-align:center;">
                <div class="glass-panel" style="padding:2rem;">
                    <span style="font-size: 2.5rem;">📶</span>
                    <h3 style="margin-top:1rem; font-family: var(--font-body); font-size: 1.2rem;">Himalayan Wi-Fi</h3>
                    <p style="color:var(--color-text-muted); font-size:0.85rem; margin-top:0.5rem;">Dual-band 100Mbps fiber internet connection with custom battery power supply.</p>
                </div>
                <div class="glass-panel" style="padding:2rem;">
                    <span style="font-size: 2.5rem;">🔥</span>
                    <h3 style="margin-top:1rem; font-family: var(--font-body); font-size: 1.2rem;">Traditional Stove</h3>
                    <p style="color:var(--color-text-muted); font-size:0.85rem; margin-top:0.5rem;">Wood-fired cast iron stove (tandoor style) to experience cold mountain nights in comfort.</p>
                </div>
                <div class="glass-panel" style="padding:2rem;">
                    <span style="font-size: 2.5rem;">🍎</span>
                    <h3 style="margin-top:1rem; font-family: var(--font-body); font-size: 1.2rem;">Organic Kitchen</h3>
                    <p style="color:var(--color-text-muted); font-size:0.85rem; margin-top:0.5rem;">Traditional Kinnauri meals prepared by the host family using crops from our own garden.</p>
                </div>
                <div class="glass-panel" style="padding:2rem;">
                    <span style="font-size: 2.5rem;">🏔️</span>
                    <h3 style="margin-top:1rem; font-family: var(--font-body); font-size: 1.2rem;">Sacred Balconies</h3>
                    <p style="color:var(--color-text-muted); font-size:0.85rem; margin-top:0.5rem;">All suites include private balconies looking directly onto the Kinner Kailash peak massif.</p>
                </div>
            </div>
        </section>

        <!-- Newsletter Sign-up widget -->
        <section class="section-container" style="text-align:center; max-width:800px;">
            <div class="glass-panel" style="padding:3.5rem 2rem;">
                <h2 style="font-family:var(--font-heading); font-size:2rem; margin-bottom:0.5rem;">Subscribe to Himalayan Stories</h2>
                <p style="color:var(--color-text-muted); margin-bottom:2rem; font-size:0.95rem;">Join our small newsletter to receive updates on weather conditions, snowfall alerts, apple seasons, and promotion coupons.</p>
                <form id="newsletter-form" style="display:flex; gap: 0.75rem; justify-content:center; max-width:500px; margin: 0 auto; flex-wrap:wrap;">
                    <input type="email" id="news-email" class="form-control" placeholder="yourname@gmail.com" required style="flex-grow:1;">
                    <button type="submit" class="btn-primary">Join Circle</button>
                </form>
            </div>
        </section>
    `;

    // Dynamically load room cards from API so Home page always shows latest images
    (async () => {
        const featuredGrid = document.getElementById("home-featured-rooms");
        if (!featuredGrid) return;
        try {
            const rooms = await fetchRooms();
            if (!rooms || rooms.length === 0) return;

            // Show first 2 rooms as featured cards (or all if fewer than 2)
            const featured = rooms.slice(0, 2);

            const FALLBACK = [
                "/images/kailash_suite_1.svg",
                "/images/kailash_suite_2.svg",
                "/images/mountain_view_1.svg",
                "/images/family_room_1.svg"
            ];

            function resolveImg(src, idx) {
                if (!src) return FALLBACK[idx % FALLBACK.length];
                if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) return src;
                if (src.startsWith("/images/") || src.startsWith("images/")) return src.startsWith("/") ? src : "/" + src;
                return FALLBACK[idx % FALLBACK.length];
            }

            featuredGrid.innerHTML = featured.map((room, idx) => {
                const primaryImg = resolveImg((room.images || [])[0], idx);
                const photoCount = (room.images || []).length || 1;
                return `
                    <div class="glass-panel glass-panel-hover room-card">
                        <a href="/gallery?room=${room.id}" class="room-image-link" style="display:block; width:100%; height:240px; position:relative; overflow:hidden; border-radius:12px 12px 0 0; text-decoration:none;">
                            <img src="${primaryImg}"
                                 alt="${room.name}"
                                 class="room-primary-img"
                                 style="width:100%; height:100%; object-fit:cover;"
                                 onerror="this.src='${FALLBACK[idx % FALLBACK.length]}'">
                            <div style="position:absolute; inset:0; background:linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.15) 60%, transparent 100%); display:flex; align-items:flex-end; padding:1rem;">
                                <span style="color:white; font-size:0.85rem; font-weight:600; display:flex; align-items:center; gap:0.4rem; background:rgba(3,7,18,0.85); padding:0.4rem 0.85rem; border-radius:20px; border:1px solid var(--accent-cyan);">
                                    🖼️ View Gallery (${photoCount} photos)
                                </span>
                            </div>
                            <span class="room-badge" style="z-index:6; position:absolute; top:12px; right:12px;">${room.view_type || ""}</span>
                        </a>
                        <div class="room-info">
                            <h3 class="room-card-title">${room.name}</h3>
                            <p class="room-desc">${room.description || ""}</p>
                            <div class="room-footer">
                                <span class="price-amount" style="font-size:1.25rem;">
                                    ₹${(room.base_price || 0).toLocaleString("en-IN")}
                                    <span style="font-size:0.8rem; font-weight:normal; color:var(--color-text-muted);">/ night</span>
                                </span>
                                <a href="/rooms" class="btn-primary" style="padding:0.5rem 1.25rem; font-size:0.9rem;">Book Sanctuary</a>
                            </div>
                        </div>
                    </div>
                `;
            }).join("");

        } catch (err) {
            console.warn("Home featured rooms fetch failed:", err);
        }
    })();

    // Hook up home check-in validation
    const checkin = document.getElementById("home-checkin");
    const checkout = document.getElementById("home-checkout");
    checkin.addEventListener("change", (e) => {
        const val = e.target.value;
        if (val) {
            const min = new Date(val);
            min.setDate(min.getDate() + 1);
            checkout.min = min.toISOString().split("T")[0];
            if (checkout.value && checkout.value < checkout.min) {
                checkout.value = checkout.min;
            }
        }
    });

    // Handle search redirect
    document.getElementById("quick-search-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const ci = checkin.value;
        const co = checkout.value;
        const g = document.getElementById("home-guests").value;
        
        window.history.pushState({}, "", `/rooms?check_in=${ci}&check_out=${co}&guests=${g}`);
        handleRoute();
    });

    // Newsletter Toast
    document.getElementById("newsletter-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("news-email").value;
        alert(`Welcome to our Himalayan Circle! A verification email has been dispatched to: ${email}`);
        document.getElementById("news-email").value = "";
    });
}

// 2. About Page
function renderAbout(container) {
    container.innerHTML = `
        <div class="main-content">
            <div class="section-container" style="max-width:900px;">
                <div class="section-header">
                    <span class="section-subtitle">Local Roots</span>
                    <h1 class="section-title">The Story of Shanti</h1>
                </div>
                
                <div class="glass-panel" style="padding:3rem; line-height:1.8;">
                    <p style="font-size: 1.15rem; color:var(--accent-cyan); font-style:italic; margin-bottom:2rem; text-align:center;">
                        "Shanti represents a sanctuary built with love, preserving the cultural core of Kinnauri hospitality."
                    </p>
                    
                    <p style="margin-bottom:1.5rem;">
                        Perched in the quiet altitudes of Kalpa village, overlooking the ancient trade networks of the Silk Route, Shanti Home Stay began as a family home. Managed by Uncle Suresh and his family, we seek to provide travelers with an authentic look into the rich traditions, architectural styles, and culinary landscapes of the Kinnaur district of Himachal Pradesh.
                    </p>
                    
                    <p style="margin-bottom:1.5rem;">
                        Our structures combine natural stone foundations and aromatic cedar-wood beams, constructed in the traditional Kath-Kuni architectural style to withstand high winter snow loads and earthquakes. We generate organic agricultural products on our adjacent lands, growing apples, apricots, almonds, kidney beans, and local grains.
                    </p>

                    <h3 style="font-family:var(--font-heading); margin-top:2.5rem; margin-bottom:1rem; color:var(--accent-amber);">Family Hospitality Redefined</h3>
                    <p>
                        We do not treat our guests like tourists. Instead, we welcome you into our daily cycles: harvesting fruit in the orchards during late autumn, cozying up to read around the family stove in deep winter, or joining guided walks to historic temples and glaciers during spring. Enjoy high-speed fiber internet and premium heated suites while relaxing in the authentic charm of a Himalayan home.
                    </p>
                </div>
            </div>
        </div>
    `;
}

// 3. Experiences Page
function renderExperiences(container) {
    container.innerHTML = `
        <div class="main-content">
            <div class="section-container">
                <div class="section-header">
                    <span class="section-subtitle">Himalayan Quests</span>
                    <h1 class="section-title">Curated Local Experiences</h1>
                </div>

                <div class="experiences-grid">
                    <div class="glass-panel experience-card exp-himalayas">
                        <div class="experience-info">
                            <span style="color:var(--accent-amber); font-size:0.8rem; font-weight:600; text-transform:uppercase;">Guided Adventure</span>
                            <h3 style="margin-top:0.25rem;">Kinner Kailash Peak Walks</h3>
                            <p>Embark on day hikes to prime viewing platforms or high forest meadows. Capture the peaks changing colors from golden orange to purple at twilight.</p>
                        </div>
                    </div>

                    <div class="glass-panel experience-card exp-orchard">
                        <div class="experience-info">
                            <span style="color:var(--accent-cyan); font-size:0.8rem; font-weight:600; text-transform:uppercase;">Agrarian Harvesting</span>
                            <h3 style="margin-top:0.25rem;">Organic Apple Harvesting</h3>
                            <p>Walk through our family-run orchards. Participate in picking sweet apples, drinking fresh apple cider, and learning local preserve techniques.</p>
                        </div>
                    </div>

                    <div class="glass-panel experience-card exp-culture">
                        <div class="experience-info">
                            <span style="color:var(--accent-green); font-size:0.8rem; font-weight:600; text-transform:uppercase;">Local Heritage</span>
                            <h3 style="margin-top:0.25rem;">Hu-Bu-Lan-Kar Monastery Tour</h3>
                            <p>A quiet walk to Kalpa's 1000-year-old Buddhist monastery, including conversations on heritage preservation with Kinnaur locals.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// 4. Reviews Page
async function renderReviews(container) {
    container.innerHTML = `
        <div class="main-content">
            <div class="section-container">
                <div class="section-header">
                    <span class="section-subtitle">Guest Diaries</span>
                    <h1 class="section-title">Verified Reviews & Feedback</h1>
                </div>

                <div style="display:grid; grid-template-columns:1.5fr 1fr; gap:3rem; align-items:flex-start;">
                    <!-- List of Reviews -->
                    <div class="testimonials-grid" id="reviews-list" style="grid-template-columns: 1fr;">
                        <div class="loader-container" style="height: 200px;">
                            <div class="shanti-spinner"></div>
                            <p>Loading guest reviews...</p>
                        </div>
                    </div>

                    <!-- Submit Review Form -->
                    <div class="glass-panel" style="padding:2.5rem;" id="review-submission-box">
                        <h3 style="margin-bottom:1.5rem; font-family:var(--font-body); color:var(--accent-cyan);">Leave a Verified Review</h3>
                        <form id="add-review-form">
                            <div class="form-group">
                                <label for="rev-name">Full Name</label>
                                <input type="text" id="rev-name" class="form-control" required placeholder="Sarah Jenkins">
                            </div>
                            <div class="form-group">
                                <label for="rev-rating">Star Rating</label>
                                <select id="rev-rating" class="form-control" required>
                                    <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                                    <option value="4">⭐⭐⭐⭐ (4/5)</option>
                                    <option value="3">⭐⭐⭐ (3/5)</option>
                                    <option value="2">⭐⭐ (2/5)</option>
                                    <option value="1">⭐ (1/5)</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="rev-text">Your Stay Review</label>
                                <textarea id="rev-text" class="form-control" rows="5" required placeholder="What was the highlight of your stay in Shanti? Detail your host experience..."></textarea>
                            </div>
                            <button type="submit" class="btn-primary" style="width:100%; margin-top:1rem;">Submit Review</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `;

    const listContainer = document.getElementById("reviews-list");
    const reviewForm = document.getElementById("add-review-form");

    async function loadReviews() {
        try {
            const list = await fetchTestimonials();
            listContainer.innerHTML = list.map(t => `
                <div class="glass-panel testimonial-card">
                    <div class="stars">${"★".repeat(t.rating)}${"☆".repeat(5 - t.rating)}</div>
                    <p class="review-text">"${t.review_text}"</p>
                    <div class="review-author">
                        <span><strong>${t.guest_name}</strong></span>
                        <span>📅 ${t.date}</span>
                    </div>
                </div>
            `).join("");
        } catch (err) {
            listContainer.innerHTML = `<p style="color:var(--accent-magenta);">Failed to fetch reviews: ${err.message}</p>`;
        }
    }

    loadReviews();

    reviewForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const nameVal = document.getElementById("rev-name").value;
        const rateVal = parseInt(document.getElementById("rev-rating").value);
        const textVal = document.getElementById("rev-text").value;

        try {
            await createTestimonial({
                guest_name: nameVal,
                rating: rateVal,
                review_text: textVal,
                date: new Date().toISOString().split("T")[0]
            });
            alert("Thank you for your feedback! Review added dynamically to our system.");
            reviewForm.reset();
            loadReviews(); // Reload
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    });
}

// 5. Blog Page
async function renderBlog(container) {
    container.innerHTML = `
        <div class="main-content">
            <div class="section-container">
                <div class="section-header">
                    <span class="section-subtitle">Himalayan Lore</span>
                    <h1 class="section-title">Stories from Kinnaur Valley</h1>
                </div>

                <div class="rooms-grid" id="blog-posts-list">
                    <div class="loader-container" style="height:200px;">
                        <div class="shanti-spinner"></div>
                        <p>Fetching local stories...</p>
                    </div>
                </div>
            </div>
        </div>
    `;

    const list = document.getElementById("blog-posts-list");
    try {
        const posts = await fetchBlogPosts();
        list.innerHTML = posts.map(p => `
            <div class="glass-panel glass-panel-hover room-card" style="display:flex; flex-direction:column; justify-content:space-between;">
                <div>
                    <div class="room-image-wrapper" style="background: linear-gradient(135deg, rgba(0,0,0,0.6), rgba(243,146,55,0.2)), url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=600') center/cover; height: 180px;"></div>
                    <div style="padding: 1.5rem 1.5rem 0 1.5rem;">
                        <span style="font-size:0.75rem; color:var(--accent-cyan); font-weight:600; text-transform:uppercase;">${p.date}</span>
                        <h3 style="font-size: 1.35rem; margin-top:0.25rem; font-family: var(--font-body);">${p.title}</h3>
                        <p style="color:var(--color-text-muted); font-size:0.85rem; margin-top:0.75rem;">${p.excerpt}</p>
                    </div>
                </div>
                <div style="padding:1.5rem;">
                    <button class="btn-secondary read-blog-btn" data-title="${p.title}" data-content="${p.content.replace(/"/g, '&quot;')}" style="width:100%; padding:0.5rem 1rem; font-size:0.9rem;">
                        Read Full Story
                    </button>
                </div>
            </div>
        `).join("");

        document.querySelectorAll(".read-blog-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const title = btn.getAttribute("data-title");
                const content = btn.getAttribute("data-content");
                alert(`📖 ${title}\n\n${content}`);
            });
        });

    } catch (err) {
        list.innerHTML = `<p style="color:var(--accent-magenta);">Error loading posts: ${err.message}</p>`;
    }
}

// 6. FAQ Accordion Page
async function renderFAQ(container) {
    container.innerHTML = `
        <div class="main-content">
            <div class="section-container" style="max-width: 800px;">
                <div class="section-header">
                    <span class="section-subtitle">Local Guidance</span>
                    <h1 class="section-title">Frequently Asked Questions</h1>
                </div>

                <div class="faq-list" id="faq-accordion-container">
                    <div class="loader-container" style="height: 200px;">
                        <div class="shanti-spinner"></div>
                        <p>Parsing frequently asked questions...</p>
                    </div>
                </div>
            </div>
        </div>
    `;

    const list = document.getElementById("faq-accordion-container");
    try {
        const faqs = await fetchFAQs();
        list.innerHTML = faqs.map(f => `
            <div class="glass-panel faq-card" data-id="${f.id}">
                <div class="faq-question">
                    <h3>${f.question}</h3>
                    <span class="faq-toggle-icon">▼</span>
                </div>
                <div class="faq-answer">
                    <p>${f.answer}</p>
                </div>
            </div>
        `).join("");

        // Hook up accordion slide triggers
        document.querySelectorAll(".faq-card").forEach(card => {
            card.addEventListener("click", () => {
                card.classList.toggle("open");
            });
        });
    } catch (err) {
        list.innerHTML = `<p style="color:var(--accent-magenta);">Error loading FAQs: ${err.message}</p>`;
    }
}

// 7. Contact Page
function renderContact(container) {
    container.innerHTML = `
        <div class="main-content">
            <div class="section-container">
                <div class="section-header">
                    <span class="section-subtitle">Say Hello</span>
                    <h1 class="section-title">Contact & Location Map</h1>
                </div>

                <div class="contact-grid">
                    <!-- Location Info -->
                    <div class="glass-panel" style="padding:2.5rem;">
                        <h2 style="font-family: var(--font-heading); margin-bottom: 1.5rem; color:var(--accent-cyan);">Shanti Home Stay</h2>
                        <p style="color:var(--color-text-muted); margin-bottom: 1.5rem;">Located near Reckong Peo in Kalpa Village, the gateway of the Kinnaur Valley. Our stay overlooks the mighty pine forests and orchard systems directly beneath the high mountain peaks.</p>
                        
                        <div style="display:flex; flex-direction:column; gap:1.25rem; font-size:0.95rem;">
                            <p>📍 <strong>Location:</strong> Kalpa Village, Reckong Peo, Kinnaur, Himachal Pradesh 172108, India</p>
                            <p>📞 <strong>Phones:</strong> +91 98765 43210 / +91 94180 55555</p>
                            <p>✉️ <strong>Emails:</strong> contact@shantihomestay.com / bookings@shantihomestay.com</p>
                        </div>

                        <!-- High fidelity Open Map Widget simulation -->
                        <div class="glass-panel" style="margin-top: 2rem; padding: 1rem; text-align:center; background: rgba(0,0,0,0.15);">
                            <span style="font-size:1.5rem;">🗺️</span>
                            <h4 style="margin-top:0.25rem;">Interactive Map Embed</h4>
                            <p style="font-size:0.8rem; color:var(--color-text-muted);">Coordinates: 31.5385° N, 78.2611° E (Kalpa)</p>
                            <div style="margin-top:1rem; border-radius:8px; height:180px; overflow:hidden; border:1px solid var(--glass-border); display:flex; align-items:center; justify-content:center; background: linear-gradient(135deg, #1b263b, #0d1b2a);">
                                <span style="font-size:0.85rem; color:var(--color-text-muted);">[ Kalpa Village Map - 3km above Reckong Peo ]</span>
                            </div>
                        </div>
                    </div>

                    <!-- Direct message Form -->
                    <div class="glass-panel" style="padding:2.5rem;">
                        <h3 style="margin-bottom:1.5rem; font-family:var(--font-body); color:var(--accent-amber);">Send Direct Message</h3>
                        <form id="contact-message-form">
                            <div class="form-group">
                                <label for="con-name">Your Full Name</label>
                                <input type="text" id="con-name" class="form-control" required placeholder="Aarav Sharma">
                            </div>
                            <div class="form-group">
                                <label for="con-email">Email Address</label>
                                <input type="email" id="con-email" class="form-control" required placeholder="aarav@example.com">
                            </div>
                            <div class="form-group">
                                <label for="con-msg">Message / Query Details</label>
                                <textarea id="con-msg" class="form-control" rows="6" required placeholder="Detail your queries regarding local trekking routes, winter snow conditions, group bookings, or taxi guides..."></textarea>
                            </div>
                            <button type="submit" class="btn-primary" style="width:100%; margin-top:1.5rem;">Send Message</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById("contact-message-form").addEventListener("submit", (e) => {
        e.preventDefault();
        alert("Thank you! Your query has been logged. Our family hosting manager will respond via email/SMS shortly.");
        document.getElementById("contact-message-form").reset();
    });
}

// 8. 404 Route Fallback
function renderNotFound(container) {
    container.innerHTML = `
        <div class="main-content">
            <div class="section-container" style="text-align:center; padding: 6rem 0;">
                <h1 style="font-size:6rem; color: var(--accent-magenta);">404</h1>
                <h2 style="font-family: var(--font-heading); margin-bottom: 1.5rem;">Peak Sanctuary Lost</h2>
                <p style="color: var(--color-text-muted); margin-bottom: 2.5rem;">We couldn't find the mountain path you are searching for.</p>
                <a href="/" class="btn-primary">Return to Base Camp (Home)</a>
            </div>
        </div>
    `;
}

// 9. Photo Gallery Page Component
async function renderGallery(container, queryParams = {}) {
    container.innerHTML = `
        <div class="main-content">
            <div class="section-container">
                <div class="section-header">
                    <span class="section-subtitle">Visual Sanctuary</span>
                    <h1 class="section-title">Shanti Homestay Photo Gallery</h1>
                    <p style="color:var(--color-text-muted); max-width:600px; margin: 0.5rem auto 0 auto;">
                        Explore our rooms, hand-carved Kinnauri architecture, organic apple orchards, and panoramic views of the sacred Kinner Kailash peak.
                    </p>
                </div>

                <!-- Gallery Category Filter Tabs -->
                <div style="display:flex; justify-content:center; gap:0.75rem; flex-wrap:wrap; margin-bottom: 2.5rem;" id="gallery-filters">
                    <button class="btn-primary gallery-filter-btn active" data-category="all">All Photos</button>
                    <div class="loader-container" style="height: 30px; width: 100px;">
                        <div class="shanti-spinner" style="width:20px; height:20px;"></div>
                    </div>
                </div>

                <!-- Gallery Grid -->
                <div class="rooms-grid" id="gallery-items-grid" style="grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem;">
                    <div class="loader-container" style="height: 250px;">
                        <div class="shanti-spinner"></div>
                        <p>Loading photo gallery...</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Lightbox Modal -->
        <div id="gallery-lightbox" class="hidden" style="position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.92); z-index:9999; display:flex; align-items:center; justify-content:center; padding:2rem;">
            <button id="lightbox-close" style="position:absolute; top:20px; right:25px; background:none; border:none; color:white; font-size:2.5rem; cursor:pointer;">&times;</button>
            <div style="max-width:90vw; max-height:85vh; text-align:center; position:relative;">
                <img id="lightbox-img" src="" alt="Gallery Image" style="max-width:100%; max-height:75vh; border-radius:12px; box-shadow: 0 10px 40px rgba(0,0,0,0.8); object-fit:contain;">
                <p id="lightbox-caption" style="margin-top:1rem; color:var(--accent-cyan); font-size:1.1rem; font-family:var(--font-heading);"></p>
            </div>
        </div>
    `;

    const filtersContainer = document.getElementById("gallery-filters");
    const grid = document.getElementById("gallery-items-grid");
    const lightbox = document.getElementById("gallery-lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const lightboxClose = document.getElementById("lightbox-close");

    const FALLBACK_GALLERY_PHOTOS = [
        "/images/kailash_suite_1.svg",
        "/images/kailash_suite_2.svg",
        "/images/mountain_view_1.svg",
        "/images/family_room_1.svg",
        "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=800",
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800"
    ];

    function safeImageSrc(src, index = 0) {
        if (!src) return FALLBACK_GALLERY_PHOTOS[index % FALLBACK_GALLERY_PHOTOS.length];
        if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) return src;
        if (src.startsWith("/images/") || src.startsWith("images/")) {
            return src.startsWith("/") ? src : "/" + src;
        }
        return FALLBACK_GALLERY_PHOTOS[index % FALLBACK_GALLERY_PHOTOS.length];
    }

    lightboxClose.addEventListener("click", () => lightbox.classList.add("hidden"));
    lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) lightbox.classList.add("hidden");
    });

    try {
        const rooms = await fetchRooms();
        const posts = await fetchBlogPosts();

        const requestedRoomId = queryParams.room || null;

        // Render dynamic category filter tabs for every room registered in system
        let filterTabsHTML = `<button class="gallery-filter-btn ${!requestedRoomId ? 'btn-primary active' : 'btn-secondary'}" data-category="all">All Photos</button>`;
        
        rooms.forEach(r => {
            const isActive = requestedRoomId === r.id;
            filterTabsHTML += `
                <button class="gallery-filter-btn ${isActive ? 'btn-primary active' : 'btn-secondary'}" data-category="${r.id}">
                    ${r.name}
                </button>
            `;
        });
        filterTabsHTML += `<button class="gallery-filter-btn ${requestedRoomId === 'orchard' ? 'btn-primary active' : 'btn-secondary'}" data-category="orchard">Orchards & Stories</button>`;
        
        filtersContainer.innerHTML = filterTabsHTML;

        let allGalleryItems = [];

        // Associate room images with specific room IDs
        rooms.forEach((r, rIdx) => {
            if (r.images && r.images.length > 0) {
                r.images.forEach((img, idx) => {
                    allGalleryItems.push({
                        src: safeImageSrc(img, rIdx + idx),
                        title: `${r.name} - Photo ${idx + 1}`,
                        subtitle: `${r.view_type} (₹${r.base_price}/night)`,
                        roomId: r.id,
                        roomName: r.name,
                        category: "rooms"
                    });
                });
            }
        });

        // Add blog/story images
        posts.forEach((p, pIdx) => {
            if (p.image) {
                allGalleryItems.push({
                    src: safeImageSrc(p.image, pIdx + 3),
                    title: p.title,
                    subtitle: `Kinnaur Story (${p.date})`,
                    category: "orchard"
                });
            }
        });

        function renderGridItems(categoryFilter) {
            let filtered = [];
            
            if (categoryFilter === "all") {
                filtered = allGalleryItems;
            } else if (categoryFilter === "orchard") {
                filtered = allGalleryItems.filter(item => item.category === "orchard");
            } else {
                // Specific Room ID filter
                filtered = allGalleryItems.filter(item => item.roomId === categoryFilter);
            }

            if (filtered.length === 0) {
                const targetRoom = rooms.find(r => r.id === categoryFilter);
                const roomTitle = targetRoom ? targetRoom.name : "Room Gallery";
                grid.innerHTML = `
                    <div class="glass-panel" style="grid-column: 1/-1; padding: 3.5rem 2rem; text-align: center; border-radius: 12px;">
                        <div style="font-size: 3rem; margin-bottom: 1rem;">📷</div>
                        <h3 style="font-family: var(--font-heading); color: var(--accent-amber); margin-bottom: 0.5rem;">${roomTitle}</h3>
                        <p style="color: var(--color-text-muted); max-width: 500px; margin: 0 auto 1.5rem auto;">
                            No photos uploaded yet for this room. Host can upload photos in the Admin Dashboard.
                        </p>
                    </div>
                `;
                return;
            }

            grid.innerHTML = filtered.map((item, i) => `
                <div class="glass-panel glass-panel-hover gallery-card" style="overflow:hidden; cursor:pointer; position:relative; border-radius:12px;" data-index="${i}">
                    <div style="height:220px; overflow:hidden; background:rgba(0,0,0,0.2); position:relative;">
                        <img src="${item.src}" alt="${item.title}" style="width:100%; height:100%; object-fit:cover; transition:transform 0.4s ease;" onerror="this.src='${FALLBACK_GALLERY_PHOTOS[i % FALLBACK_GALLERY_PHOTOS.length]}'" class="gallery-img-thumb">
                        <div style="position:absolute; bottom:0; left:0; right:0; padding:1rem; background:linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%);">
                            <h4 style="color:white; font-size:1rem; margin:0; font-family:var(--font-heading);">${item.title}</h4>
                            <span style="font-size:0.75rem; color:var(--accent-cyan);">${item.subtitle}</span>
                        </div>
                    </div>
                </div>
            `).join("");

            // Attach click event for lightbox
            grid.querySelectorAll(".gallery-card").forEach((card, idx) => {
                card.addEventListener("click", () => {
                    const item = filtered[idx];
                    lightboxImg.src = item.src;
                    lightboxCaption.innerText = `${item.title} — ${item.subtitle}`;
                    lightbox.classList.remove("hidden");
                });
            });
        }

        // Render initial category based on queryParam or "all"
        const initialCat = requestedRoomId || "all";
        renderGridItems(initialCat);

        // Filter button clicks
        filtersContainer.querySelectorAll(".gallery-filter-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                filtersContainer.querySelectorAll(".gallery-filter-btn").forEach(b => {
                    b.className = "btn-secondary gallery-filter-btn";
                });
                btn.className = "btn-primary gallery-filter-btn active";
                const cat = btn.getAttribute("data-category");
                renderGridItems(cat);
            });
        });

    } catch (err) {
        console.warn("Gallery API fetch fallback triggered:", err);
    }
}
