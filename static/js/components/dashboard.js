import { 
    fetchBookings, updateBookingStatus, fetchPricingRules, 
    createPricingRule, deletePricingRule, fetchRooms, 
    fetchOtaLogs, triggerOtaSync, fetchSEOMetadata, updateSEOMetadata,
    adminLogin, createRoom, updateRoom, deleteRoom,
    fetchBlogPosts, createBlogPost, updateBlogPost, deleteBlogPost,
    registerUser, fetchOtaSubscriptions, createOtaSubscription, deleteOtaSubscription,
    fetchEmailTemplates, updateEmailTemplate, uploadImage
} from "../api.js";

export function renderAdminDashboard(container) {
    // 1. Session verification check
    const isAuthenticated = localStorage.getItem("shanti_admin_authenticated") === "true";
    
    if (!isAuthenticated) {
        renderLoginView();
        return;
    }

    renderDashboardView();

    // Render Login card
    function renderLoginView() {
        container.innerHTML = `
            <div class="main-content" style="margin-top: 100px;">
                <div class="section-container" style="max-width: 480px; margin: 4rem auto;">
                    <div class="glass-panel" style="padding: 3rem; box-shadow: 0 10px 40px rgba(0, 229, 255, 0.15);">
                        <h2 style="font-family: var(--font-heading); margin-bottom: 0.5rem; text-align: center;">Host Access</h2>
                        <p style="color: var(--color-text-muted); text-align: center; margin-bottom: 2rem;">Log in to manage Shanti Home Stay</p>
                        
                        <form id="admin-login-form">
                            <div class="form-group">
                                <label for="login-username">Username</label>
                                <input type="text" id="login-username" class="form-control" placeholder="Enter username" required value="admin">
                            </div>
                            <div class="form-group">
                                <label for="login-password">Password</label>
                                <input type="password" id="login-password" class="form-control" placeholder="Enter password" required value="shanti_host_2026">
                            </div>
                            <button type="submit" class="btn-primary" style="width: 100%; margin-top: 1.5rem; font-size: 1rem; padding: 0.8rem;">Access Dashboard</button>
                        </form>
                        <div style="margin-top:1.5rem; font-size:0.8rem; text-align:center; color:var(--color-text-muted); line-height:1.4;">
                            <p><strong>Demo Owner</strong>: admin / shanti_host_2026</p>
                            <p><strong>Demo Staff</strong>: staff_member / shanti_staff_2026</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const form = document.getElementById("admin-login-form");
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const user = document.getElementById("login-username").value;
            const pass = document.getElementById("login-password").value;

            try {
                const res = await adminLogin(user, pass);
                localStorage.setItem("shanti_admin_authenticated", "true");
                localStorage.setItem("shanti_admin_username", res.username);
                localStorage.setItem("shanti_admin_role", res.role);
                localStorage.setItem("shanti_admin_fullname", res.full_name);
                
                alert(`Welcome, ${res.full_name}! Login successful.`);
                renderAdminDashboard(container);
            } catch (err) {
                alert(`Authentication Failed: ${err.message}`);
            }
        });
    }

    // Render Main Dashboard Layout
    function renderDashboardView() {
        const userUsername = localStorage.getItem("shanti_admin_username") || "";
        const userRole = localStorage.getItem("shanti_admin_role") || "staff";
        const userFullName = localStorage.getItem("shanti_admin_fullname") || "";
        
        const isOwner = userRole === "owner";
        const isManager = userRole === "manager" || isOwner;

        container.innerHTML = `
            <div class="main-content" style="margin-top: 100px;">
                <div class="section-container" style="max-width: 1300px; margin-top: 2rem;">
                    <div style="display:flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;">
                        <div>
                            <h1 class="section-title" style="text-align: left;">Host Portal</h1>
                            <p style="color: var(--color-text-muted);">Logged in as <strong>${userFullName}</strong> (${userRole.toUpperCase()})</p>
                        </div>
                        <!-- OTA Quick Sync Button -->
                        <button class="btn-primary" id="dashboard-ota-sync-btn" style="background: linear-gradient(135deg, var(--accent-cyan) 0%, #00b4d8 100%); box-shadow: 0 4px 15px rgba(0,229,255,0.2);">
                            🔄 Sync Channels (OTAs)
                        </button>
                    </div>

                    <!-- Admin Workspace Layout -->
                    <div class="admin-layout">
                        <!-- Sidebar Navigation -->
                        <aside class="glass-panel admin-sidebar">
                            <div class="admin-sidebar-item active" id="tab-overview" data-tab="overview">📊 Overview</div>
                            <div class="admin-sidebar-item" id="tab-calendar" data-tab="calendar">🗓️ Room Calendar</div>
                            <div class="admin-sidebar-item" id="tab-bookings" data-tab="bookings">📅 Bookings Manager</div>
                            
                            ${isManager ? `
                                <div class="admin-sidebar-item" id="tab-rooms-mgr" data-tab="rooms-mgr">🏨 Manage Rooms</div>
                                <div class="admin-sidebar-item" id="tab-stories-mgr" data-tab="stories-mgr">📖 Manage Stories</div>
                                <div class="admin-sidebar-item" id="tab-pricing" data-tab="pricing">🏷️ Seasonal Rates</div>
                                <div class="admin-sidebar-item" id="tab-ota-ical" data-tab="ota-ical">🔌 OTA iCal Sync</div>
                                <div class="admin-sidebar-item" id="tab-templates-mgr" data-tab="templates-mgr">✉️ Email Templates</div>
                                <div class="admin-sidebar-item" id="tab-seo" data-tab="seo">🔍 SEO Settings</div>
                            ` : ''}
                            
                            <div class="admin-sidebar-item" id="tab-users-mgr" data-tab="users-mgr">👥 User Accounts</div>
                            <div class="admin-sidebar-item" id="admin-logout-btn" style="margin-top: auto; border-top: 1px solid var(--glass-border); padding-top: 1rem; color: var(--accent-magenta);">🚪 Log Out</div>
                        </aside>

                        <!-- Main View Area -->
                        <section class="admin-main" id="admin-view-content">
                            <!-- Content rendered dynamically via tabs -->
                        </section>
                    </div>
                </div>
            </div>
        `;

        const viewContent = document.getElementById("admin-view-content");
        const tabItems = document.querySelectorAll(".admin-sidebar-item");
        const quickOtaSyncBtn = document.getElementById("dashboard-ota-sync-btn");
        const logoutBtn = document.getElementById("admin-logout-btn");

        let currentTab = "overview";
        let roomsCache = [];

        // Setup active states on tabs
        tabItems.forEach(tab => {
            if (tab.id === "admin-logout-btn") return;
            tab.addEventListener("click", () => {
                tabItems.forEach(t => t.classList.remove("active"));
                tab.classList.add("active");
                currentTab = tab.getAttribute("data-tab");
                switchTab(currentTab);
            });
        });

        // Logout
        logoutBtn.addEventListener("click", () => {
            if (confirm("Log out of Host Portal?")) {
                localStorage.removeItem("shanti_admin_authenticated");
                localStorage.removeItem("shanti_admin_username");
                localStorage.removeItem("shanti_admin_role");
                localStorage.removeItem("shanti_admin_fullname");
                renderAdminDashboard(container);
            }
        });

        // OTA Direct Sync
        quickOtaSyncBtn.addEventListener("click", async () => {
            quickOtaSyncBtn.innerText = "Syncing...";
            try {
                await triggerOtaSync();
                alert("OTA Synchronization success! Blocked dates updated.");
                switchTab(currentTab); // reload active tab context
            } catch (err) {
                alert(`Sync Error: ${err.message}`);
            } finally {
                quickOtaSyncBtn.innerText = "🔄 Sync Channels (OTAs)";
            }
        });

        // Init Cache
        async function initCache() {
            try {
                roomsCache = await fetchRooms();
            } catch (err) {
                console.error("Cache pre-fetch error:", err);
            }
        }

        async function switchTab(tabName) {
            // Guard role access
            const managerRequired = ["rooms-mgr", "stories-mgr", "pricing", "ota-ical", "templates-mgr", "seo"].includes(tabName);
            if (managerRequired && !isManager) {
                viewContent.innerHTML = `
                    <div class="glass-panel" style="padding: 3rem; text-align:center;">
                        <span style="font-size:3rem;">🔒</span>
                        <h2 style="font-family:var(--font-heading); color:var(--accent-magenta); margin-top:1rem;">Restricted Access</h2>
                        <p style="color:var(--color-text-muted); margin-top:0.5rem;">Role "Staff" does not have permissions to modify site resources or configurations.</p>
                    </div>
                `;
                return;
            }

            viewContent.innerHTML = `
                <div class="loader-container" style="height: 300px;">
                    <div class="shanti-spinner"></div>
                    <p>Loading database states...</p>
                </div>
            `;
            
            if (roomsCache.length === 0 || tabName === "rooms-mgr") {
                await initCache();
            }

            try {
                if (tabName === "overview") {
                    await renderOverview();
                } else if (tabName === "rooms-mgr") {
                    await renderRoomsManager();
                } else if (tabName === "stories-mgr") {
                    await renderStoriesManager();
                } else if (tabName === "bookings") {
                    await renderBookingsManager();
                } else if (tabName === "calendar") {
                    await renderCalendarWidget();
                } else if (tabName === "pricing") {
                    await renderPricingManager();
                } else if (tabName === "ota-ical") {
                    await renderOtaICalManager();
                } else if (tabName === "templates-mgr") {
                    await renderEmailTemplatesManager();
                } else if (tabName === "seo") {
                    await renderSeoSettings();
                } else if (tabName === "users-mgr") {
                    await renderUserAccountsManager();
                }
            } catch (err) {
                viewContent.innerHTML = `<p style="color: var(--accent-magenta);">Error loading view: ${err.message}</p>`;
            }
        }

        // Tab: Overview Dashboard
        async function renderOverview() {
            const bookings = await fetchBookings();
            const otaLogs = await fetchOtaLogs();
            
            const activeBookings = bookings.filter(b => ["confirmed", "checked_in"].includes(b.status));
            const totalRevenue = bookings
                .filter(b => b.status !== "cancelled")
                .reduce((sum, b) => sum + b.total_price, 0);
                
            const totalRoomNights = 30 * roomsCache.length;
            const occupiedNights = bookings
                .filter(b => b.status !== "cancelled")
                .reduce((sum, b) => {
                    const nights = Math.ceil((new Date(b.check_out) - new Date(b.check_in)) / (1000*60*60*24));
                    return sum + nights;
                }, 0);
            const occupancyRate = totalRoomNights > 0 ? Math.min(Math.round((occupiedNights / totalRoomNights) * 100), 100) : 0;
            
            // Commission saved (approx 15% of total direct revenue)
            const commissionSaved = Math.round(totalRevenue * 0.15);

            viewContent.innerHTML = `
                <div class="admin-metrics-grid">
                    <div class="glass-panel metric-card">
                        <span class="metric-title">Monthly Occupancy</span>
                        <span class="metric-val">${occupancyRate}%</span>
                        <span class="metric-change text-success">▲ Stable demand</span>
                    </div>
                    <div class="glass-panel metric-card">
                        <span class="metric-title">Direct Revenue</span>
                        <span class="metric-val">₹${totalRevenue.toLocaleString("en-IN")}</span>
                        <span class="metric-change text-success">▲ Direct booking channels</span>
                    </div>
                    <div class="glass-panel metric-card">
                        <span class="metric-title">Active Bookings</span>
                        <span class="metric-val">${activeBookings.length}</span>
                        <span class="metric-change text-success">0 Overlapping conflicts</span>
                    </div>
                    <div class="glass-panel metric-card">
                        <span class="metric-title">Commission Saved</span>
                        <span class="metric-val">₹${commissionSaved.toLocaleString("en-IN")}</span>
                        <span class="metric-change text-success">▲ 15% saved vs OTA fees</span>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 2rem; margin-top: 1rem; flex-wrap: wrap;">
                    <div class="glass-panel" style="padding: 1.75rem;">
                        <h3 style="margin-bottom: 1.25rem; font-family: var(--font-body);">Incoming Direct Guests</h3>
                        <div class="table-wrapper">
                            <table class="admin-table">
                                <thead>
                                    <tr>
                                        <th>Guest</th>
                                        <th>Room</th>
                                        <th>Check In</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${bookings.slice(0, 4).map(b => {
                                        const r = roomsCache.find(room => room.id === b.room_id) || { name: "Unknown Room" };
                                        return `
                                            <tr>
                                                <td><strong>${b.guest_name}</strong><br><span style="font-size: 0.8rem; color: var(--color-text-muted);">${b.guest_phone}</span></td>
                                                <td>${r.name}</td>
                                                <td>${b.check_in}</td>
                                                <td><span class="status-badge badge-${b.status}">${b.status}</span></td>
                                            </tr>
                                        `;
                                    }).join("")}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div class="glass-panel" style="padding: 1.75rem; display: flex; flex-direction: column; gap: 1.25rem;">
                        <h3 style="font-family: var(--font-body);">Sync Actions History</h3>
                        <div style="display:flex; flex-direction: column; gap: 1rem; overflow-y: auto; max-height: 250px;">
                            ${otaLogs.slice(0, 4).map(log => `
                                <div style="font-size: 0.85rem; border-left: 2px solid var(--accent-cyan); padding-left: 0.75rem;">
                                    <div style="display:flex; justify-content:space-between; font-weight: 600;">
                                        <span>${log.channel}</span>
                                        <span style="color: var(--color-text-muted); font-size: 0.75rem;">${new Date(log.timestamp).toLocaleTimeString()}</span>
                                    </div>
                                    <p style="color: var(--color-text-muted); font-size: 0.8rem; margin-top: 0.2rem;">${log.action}</p>
                                </div>
                            `).join("")}
                        </div>
                    </div>
                </div>
            `;
        }

        // Tab: User Accounts Manager
        async function renderUserAccountsManager() {
            viewContent.innerHTML = `
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:2rem; flex-wrap:wrap;">
                    <!-- Profile Card -->
                    <div class="glass-panel" style="padding:2.5rem; height:fit-content;">
                        <h3 style="font-family:var(--font-body); margin-bottom:1.5rem; color:var(--accent-cyan);">Your Session Profile</h3>
                        <div style="display:flex; flex-direction:column; gap:1.25rem; font-size:1rem;">
                            <p>👤 <strong>Full Name:</strong> ${userFullName}</p>
                            <p>🔑 <strong>Username ID:</strong> ${userUsername}</p>
                            <p>🛡️ <strong>Access Role:</strong> <span class="status-badge badge-confirmed">${userRole.toUpperCase()}</span></p>
                            <p>❄️ <strong>Location:</strong> Kalpa, Himachal Pradesh</p>
                        </div>
                    </div>

                    <!-- Signup New User form (Owner Only) -->
                    <div class="glass-panel" style="padding:2.5rem;">
                        <h3 style="font-family:var(--font-body); margin-bottom:1.5rem; color:var(--accent-amber);">Onboard Host Staff</h3>
                        ${isOwner ? `
                            <form id="user-registration-form">
                                <div class="form-group">
                                    <label for="reg-name">Full Name</label>
                                    <input type="text" id="reg-name" class="form-control" placeholder="Rohan Negi" required>
                                </div>
                                <div class="form-group">
                                    <label for="reg-username">Username ID</label>
                                    <input type="text" id="reg-username" class="form-control" placeholder="rohan_staff" required>
                                </div>
                                <div class="form-group">
                                    <label for="reg-password">Password</label>
                                    <input type="password" id="reg-password" class="form-control" placeholder="••••••••" required>
                                </div>
                                <div class="form-group">
                                    <label for="reg-role">System Access Role</label>
                                    <select id="reg-role" class="form-control">
                                        <option value="staff">Staff (Reception / Check-in view)</option>
                                        <option value="manager">Manager (Calendar, Rates, CMS CRUD)</option>
                                        <option value="owner">Owner (Full control & User settings)</option>
                                    </select>
                                </div>
                                <button type="submit" class="btn-primary" style="width:100%; margin-top:1.5rem;">Register New Account</button>
                            </form>
                        ` : `
                            <p style="color:var(--color-text-muted); font-size:0.95rem;">Only the <strong>Owner</strong> account can register or manage system credentials for additional staff members.</p>
                        `}
                    </div>
                </div>
            `;

            if (isOwner) {
                const regForm = document.getElementById("user-registration-form");
                regForm.addEventListener("submit", async (e) => {
                    e.preventDefault();
                    const name = document.getElementById("reg-name").value.trim();
                    const username = document.getElementById("reg-username").value.trim();
                    const pass = document.getElementById("reg-password").value;
                    const role = document.getElementById("reg-role").value;

                    try {
                        await registerUser({ username, password: pass, role, full_name: name });
                        alert(`Account successfully created for ${name}!`);
                        regForm.reset();
                    } catch (err) {
                        alert(`Registration failed: ${err.message}`);
                    }
                });
            }
        }

        // Tab: OTA iCal synchronization manager
        async function renderOtaICalManager() {
            const subs = await fetchOtaSubscriptions();

            viewContent.innerHTML = `
                <div class="glass-panel" style="padding: 2rem;">
                    <h2 style="font-family:var(--font-heading); font-size:1.6rem; color:var(--accent-cyan); margin-bottom:1rem;">iCal OTA Synchronization</h2>
                    <p style="color:var(--color-text-muted); font-size:0.95rem; margin-bottom:2rem;">
                        Synchronize availability with external channels by importing their iCal calendars and exporting local feeds.
                    </p>

                    <div style="display:grid; grid-template-columns: 1.2fr 1fr; gap:3rem; flex-wrap:wrap; align-items:flex-start;">
                        <!-- Subscriptions List & Exporters -->
                        <div>
                            <h3 style="font-family:var(--font-body); margin-bottom:1rem; color:var(--accent-amber);">Local iCal Feeds (Export to OTAs)</h3>
                            <p style="font-size:0.85rem; color:var(--color-text-muted); margin-bottom:1.5rem;">Copy these URLs and paste them into your Airbnb/Booking.com calendar export fields.</p>
                            <div style="display:flex; flex-direction:column; gap:1.25rem;">
                                ${roomsCache.map(r => {
                                    const feedUrl = `${window.location.origin}/api/ota/ical/${r.id}.ics`;
                                    return `
                                        <div class="glass-panel" style="padding:1rem; background:rgba(0,0,0,0.15);">
                                            <strong>${r.name} export feed:</strong>
                                            <input type="text" readonly class="form-control" value="${feedUrl}" style="margin-top:0.5rem; font-family:monospace; font-size:0.8rem; background:rgba(0,0,0,0.25);" onclick="this.select()">
                                        </div>
                                    `;
                                }).join("")}
                            </div>

                            <h3 style="font-family:var(--font-body); margin-top:3rem; margin-bottom:1rem;">Imported OTA Feeds</h3>
                            <div class="table-wrapper">
                                <table class="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Room</th>
                                            <th>Platform</th>
                                            <th>iCal Sync URL</th>
                                            <th style="text-align:right;">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${subs.length === 0 ? `<tr><td colspan="4" style="text-align:center; color:var(--color-text-muted);">No imported feeds.</td></tr>` : subs.map(s => {
                                            const r = roomsCache.find(room => room.id === s.room_id) || { name: "Unknown" };
                                            return `
                                                <tr>
                                                    <td><strong>${r.name}</strong></td>
                                                    <td><span class="status-badge badge-confirmed">${s.platform_name}</span></td>
                                                    <td style="max-width:200px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:0.8rem; color:var(--color-text-muted);">${s.ical_url}</td>
                                                    <td style="text-align:right;">
                                                        <button class="btn-secondary btn-delete-sub" data-id="${s.id}" style="padding:0.25rem 0.5rem; font-size:0.8rem; border-color:var(--accent-magenta); color:var(--accent-magenta);">Remove</button>
                                                    </td>
                                                </tr>
                                            `;
                                        }).join("")}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <!-- Import feed form -->
                        <div class="glass-panel" style="padding:2rem;">
                            <h3 style="font-family:var(--font-body); margin-bottom:1.5rem; color:var(--accent-cyan);">Subscribe to External Calendar</h3>
                            <form id="ota-ical-import-form">
                                <div class="form-group">
                                    <label for="import-room">Local Sanctuary Room</label>
                                    <select id="import-room" class="form-control" required>
                                        ${roomsCache.map(r => `<option value="${r.id}">${r.name}</option>`).join("")}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="import-platform">Channel Platform</label>
                                    <select id="import-platform" class="form-control">
                                        <option value="Airbnb">Airbnb</option>
                                        <option value="Booking.com">Booking.com</option>
                                        <option value="Agoda">Agoda</option>
                                        <option value="Tripadvisor">Tripadvisor</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="import-url">iCal Subscription URL</label>
                                    <input type="url" id="import-url" class="form-control" placeholder="https://www.airbnb.com/calendar/ical/..." required>
                                </div>
                                <button type="submit" class="btn-primary" style="width:100%; margin-top:1.5rem;">Import Calendar Feed</button>
                            </form>
                        </div>
                    </div>
                </div>
            `;

            const importForm = document.getElementById("ota-ical-import-form");
            importForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const roomId = document.getElementById("import-room").value;
                const platform = document.getElementById("import-platform").value;
                const icalUrl = document.getElementById("import-url").value.trim();

                try {
                    await createOtaSubscription({ room_id: roomId, platform_name: platform, ical_url: icalUrl });
                    alert("iCal calendar link imported successfully!");
                    switchTab("ota-ical");
                } catch (err) {
                    alert(`Error importing feed: ${err.message}`);
                }
            });

            document.querySelectorAll(".btn-delete-sub").forEach(btn => {
                btn.addEventListener("click", async () => {
                    const subId = btn.getAttribute("data-id");
                    if (confirm("Disconnect this calendar feed?")) {
                        try {
                            await deleteOtaSubscription(subId);
                            switchTab("ota-ical");
                        } catch (err) {
                            alert(`Error removing: ${err.message}`);
                        }
                    }
                });
            });
        }

        // Tab: Email templates manager
        async function renderEmailTemplatesManager() {
            const templates = await fetchEmailTemplates();

            viewContent.innerHTML = `
                <div class="glass-panel" style="padding: 2rem;">
                    <h2 style="font-family:var(--font-heading); font-size:1.6rem; color:var(--accent-cyan); margin-bottom:1rem;">Automated Notification Templates</h2>
                    <p style="color:var(--color-text-muted); font-size:0.95rem; margin-bottom:2rem;">
                        Customize confirmation messages and newsletters sent automatically to direct guests.
                    </p>

                    <div style="display:grid; grid-template-columns: 200px 1fr; gap:2.5rem; flex-wrap:wrap; align-items:flex-start;">
                        <!-- List -->
                        <div class="glass-panel" style="padding:1rem; display:flex; flex-direction:column; gap:0.5rem; background:rgba(0,0,0,0.15);">
                            ${templates.map((t, idx) => `
                                <button class="btn-secondary template-nav-btn ${idx === 0 ? 'active' : ''}" data-id="${t.id}" style="width:100%; text-align:left; border:none; padding:0.75rem 1rem;">
                                    📝 ${t.name}
                                </button>
                            `).join("")}
                        </div>

                        <!-- Editor -->
                        <div class="glass-panel" style="padding:2rem;" id="template-editor-box">
                            <!-- Populated on button click -->
                        </div>
                    </div>
                </div>
            `;

            const editorBox = document.getElementById("template-editor-box");

            function loadTemplateEditor(tplId) {
                const tpl = templates.find(t => t.id === tplId);
                if (!tpl) return;

                editorBox.innerHTML = `
                    <h3 style="font-family:var(--font-body); margin-bottom:1.5rem; color:var(--accent-cyan);">Edit ${tpl.name} template</h3>
                    <form id="email-tpl-edit-form">
                        <input type="hidden" id="tpl-id-field" value="${tpl.id}">
                        <div class="form-group">
                            <label for="tpl-subject-field">Email Subject Title</label>
                            <input type="text" id="tpl-subject-field" class="form-control" value="${tpl.subject}" required>
                        </div>
                        <div class="form-group" style="margin-top:1rem;">
                            <label for="tpl-body-field">HTML Narrative Body</label>
                            <textarea id="tpl-body-field" class="form-control" rows="12" style="font-family:monospace; font-size:0.9rem;" required>${tpl.body_html}</textarea>
                        </div>
                        <div style="margin-top:0.75rem; font-size:0.75rem; color:var(--color-text-muted);">
                            Available dynamic tags: <code>{{guest_name}}</code>, <code>{{room_name}}</code>, <code>{{check_in}}</code>, <code>{{check_out}}</code>, <code>{{total_price}}</code>
                        </div>
                        <button type="submit" class="btn-primary" style="margin-top:1.5rem;">Save Email Template</button>
                    </form>
                `;

                document.getElementById("email-tpl-edit-form").addEventListener("submit", async (e) => {
                    e.preventDefault();
                    const s = document.getElementById("tpl-subject-field").value.trim();
                    const b = document.getElementById("tpl-body-field").value.trim();

                    try {
                        const updated = await updateEmailTemplate(tpl.id, {
                            id: tpl.id,
                            name: tpl.name,
                            subject: s,
                            body_html: b
                        });
                        // update local cache
                        tpl.subject = s;
                        tpl.body_html = b;
                        alert("Email template details saved persistently.");
                    } catch (err) {
                        alert(`Failed: ${err.message}`);
                    }
                });
            }

            // Bind template selector buttons
            const navBtns = document.querySelectorAll(".template-nav-btn");
            navBtns.forEach(btn => {
                btn.addEventListener("click", () => {
                    navBtns.forEach(b => b.classList.remove("active"));
                    btn.classList.add("active");
                    loadTemplateEditor(btn.getAttribute("data-id"));
                });
            });

            // Initial load
            if (templates.length > 0) {
                loadTemplateEditor(templates[0].id);
            }
        }

        // Tab: Rooms Manager (CRUD)
        async function renderRoomsManager() {
            viewContent.innerHTML = `
                <div class="glass-panel" style="padding: 2rem;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 2rem; flex-wrap:wrap; gap:1rem;">
                        <h2 style="font-family: var(--font-body); font-size: 1.5rem;">Sanctuary Room Configurations</h2>
                        <button class="btn-primary" id="add-room-trigger-btn">➕ Configure New Room</button>
                    </div>

                    <div id="room-form-area" class="hidden" style="margin-bottom: 3rem; padding: 2rem; border: 1px solid var(--glass-border); border-radius: var(--border-radius-md); background: rgba(0,0,0,0.25);">
                        <h3 id="room-form-title" style="margin-bottom: 1.5rem; color: var(--accent-cyan);">Configure Room</h3>
                        <form id="room-crud-form">
                            <input type="hidden" id="room-action-mode" value="create">
                            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:1.5rem; flex-wrap:wrap;">
                                <div class="form-group">
                                    <label for="room-id-field">Room ID (e.g., room-4)</label>
                                    <input type="text" id="room-id-field" class="form-control" placeholder="room-4" required>
                                </div>
                                <div class="form-group">
                                    <label for="room-name-field">Room Name</label>
                                    <input type="text" id="room-name-field" class="form-control" placeholder="Kinnauri Pine Room" required>
                                </div>
                                <div class="form-group">
                                    <label for="room-price-field">Base Price / Night (INR)</label>
                                    <input type="number" id="room-price-field" class="form-control" placeholder="5000" required min="100">
                                </div>
                                <div class="form-group">
                                    <label for="room-capacity-field">Max Guests Capacity</label>
                                    <input type="number" id="room-capacity-field" class="form-control" placeholder="2" required min="1">
                                </div>
                                <div class="form-group">
                                    <label for="room-bed-field">Bed Type Description</label>
                                    <input type="text" id="room-bed-field" class="form-control" placeholder="King Bed + Twin Daybed" required>
                                </div>
                                <div class="form-group">
                                    <label for="room-view-field">View Type Description</label>
                                    <input type="text" id="room-view-field" class="form-control" placeholder="Snowy Peaks & Apple Orchards" required>
                                </div>
                            </div>
                            <div class="form-group" style="margin-top:1rem;">
                                <label for="room-desc-field">Room Excerpt Description</label>
                                <textarea id="room-desc-field" class="form-control" rows="3" placeholder="Describe the boutique crafts, balcony details, heating facilities, etc..." required></textarea>
                            </div>
                            <div class="form-group" style="margin-top:1rem;">
                                <label for="room-amenities-field">Amenities (Comma separated)</label>
                                <input type="text" id="room-amenities-field" class="form-control" placeholder="Private Balcony, Smart Room Heater, Wi-Fi (100Mbps), En-suite Geyser">
                            </div>
                            <div class="form-group" style="margin-top:1rem;">
                                <label for="room-images-field">Room Photos (Upload multiple or enter comma-separated filenames)</label>
                                <div style="display:flex; gap:0.5rem;">
                                    <input type="text" id="room-images-field" class="form-control" placeholder="kinner_kailash_suite_1.webp, kinner_kailash_suite_2.webp" style="flex:1;">
                                    <label class="btn-secondary" style="margin:0; padding:0.6rem 1rem; cursor:pointer; display:flex; align-items:center; justify-content:center; white-space:nowrap;">
                                        📁 Upload Photos
                                        <input type="file" id="room-image-uploader" accept="image/*" multiple style="display:none;">
                                    </label>
                                </div>
                                <div id="room-image-previews-container" style="display:flex; gap:10px; flex-wrap:wrap; margin-top:10px;"></div>
                            </div>
                            
                            <div style="display:flex; gap:1rem; margin-top:2rem;">
                                <button type="submit" class="btn-primary" id="room-save-btn">Save Room Setup</button>
                                <button type="button" class="btn-secondary" id="room-cancel-btn">Cancel</button>
                            </div>
                        </form>
                    </div>

                    <div class="table-wrapper">
                        <table class="admin-table">
                            <thead>
                                <tr>
                                    <th>Room ID</th>
                                    <th>Name</th>
                                    <th>Details</th>
                                    <th>Base Tariff</th>
                                    <th>Capacity</th>
                                    <th style="text-align:right;">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${roomsCache.map(r => `
                                    <tr>
                                        <td style="font-family:monospace; color:var(--accent-cyan); font-weight:700;">${r.id}</td>
                                        <td>
                                            <div style="display:flex; align-items:center; gap:10px;">
                                                <img src="${(r.images && r.images.length > 0) ? (r.images[0].startsWith('http') || r.images[0].startsWith('/') ? r.images[0] : '/' + r.images[0]) : '/kinner_kailash_suite_1.webp'}" style="width:40px; height:40px; border-radius:6px; object-fit:cover;" onerror="this.src='/kinner_kailash_suite_1.webp'">
                                                <div>
                                                    <strong>${r.name}</strong><br>
                                                    <span style="font-size:0.8rem; color:var(--color-text-muted);">${r.view_type} (${(r.images ? r.images.length : 0)} photos)</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td style="max-width:300px; font-size:0.85rem; color:var(--color-text-muted);">${r.description.slice(0, 80)}...</td>
                                        <td style="font-weight:600; color:var(--accent-amber);">₹${r.base_price}/night</td>
                                        <td>👤 ${r.capacity} Guests</td>
                                        <td style="text-align:right; white-space:nowrap;">
                                            <button class="btn-primary btn-edit-room" data-id="${r.id}" style="padding:0.3rem 0.6rem; font-size:0.8rem; background:rgba(0,229,255,0.15); border:1px solid var(--accent-cyan); color:var(--accent-cyan); box-shadow:none;">Edit</button>
                                            <button class="btn-secondary btn-delete-room" data-id="${r.id}" style="padding:0.3rem 0.6rem; font-size:0.8rem; border-color:var(--accent-magenta); color:var(--accent-magenta); margin-left:5px;">Delete</button>
                                        </td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;

            const formArea = document.getElementById("room-form-area");
            const triggerBtn = document.getElementById("add-room-trigger-btn");
            const cancelBtn = document.getElementById("room-cancel-btn");
            const crudForm = document.getElementById("room-crud-form");
            const idField = document.getElementById("room-id-field");
            const nameField = document.getElementById("room-name-field");
            const priceField = document.getElementById("room-price-field");
            const capField = document.getElementById("room-capacity-field");
            const bedField = document.getElementById("room-bed-field");
            const viewField = document.getElementById("room-view-field");
            const descField = document.getElementById("room-desc-field");
            const amenitiesField = document.getElementById("room-amenities-field");
            const imagesField = document.getElementById("room-images-field");
            const modeField = document.getElementById("room-action-mode");
            const roomImageUploader = document.getElementById("room-image-uploader");

            function updatePreviewThumbnails(imgArray) {
                const container = document.getElementById("room-image-previews-container");
                if (!container) return;
                if (!imgArray || imgArray.length === 0) {
                    container.innerHTML = `<span style="font-size:0.8rem; color:var(--color-text-muted);">No images attached yet. Click "Upload Photos" to add room images.</span>`;
                    return;
                }
                container.innerHTML = imgArray.map((img, idx) => {
                    const src = img.startsWith('http') || img.startsWith('/') ? img : '/' + img;
                    return `
                        <div style="position:relative; width:70px; height:70px; border-radius:6px; overflow:hidden; border:1px solid var(--glass-border);">
                            <img src="${src}" style="width:100%; height:100%; object-fit:cover;" onerror="this.src='/kinner_kailash_suite_1.webp'">
                            <button type="button" class="remove-img-btn" data-idx="${idx}" title="Remove photo" style="position:absolute; top:2px; right:2px; background:rgba(255,0,0,0.85); color:white; border:none; border-radius:50%; width:20px; height:20px; font-size:11px; cursor:pointer; display:flex; align-items:center; justify-content:center; font-weight:bold;">✕</button>
                        </div>
                    `;
                }).join("");

                container.querySelectorAll(".remove-img-btn").forEach(btn => {
                    btn.addEventListener("click", () => {
                        const removeIdx = parseInt(btn.getAttribute("data-idx"));
                        const currentVal = imagesField.value.split(",").map(i => i.trim()).filter(i => i);
                        const updated = currentVal.filter((_, i) => i !== removeIdx);
                        imagesField.value = updated.join(", ");
                        updatePreviewThumbnails(updated);
                    });
                });
            }

            imagesField.addEventListener("input", () => {
                const currentArr = imagesField.value.split(",").map(i => i.trim()).filter(i => i);
                updatePreviewThumbnails(currentArr);
            });

            roomImageUploader.addEventListener("change", async (e) => {
                const files = Array.from(e.target.files);
                if (files.length === 0) return;
                try {
                    let uploadedNames = [];
                    for (const file of files) {
                        const res = await uploadImage(file);
                        uploadedNames.push(res.filename);
                    }
                    let currentArr = imagesField.value.split(",").map(i => i.trim()).filter(i => i);
                    currentArr = [...currentArr, ...uploadedNames];
                    imagesField.value = currentArr.join(", ");
                    updatePreviewThumbnails(currentArr);
                    alert(`Successfully uploaded ${uploadedNames.length} image(s)!`);
                } catch (err) {
                    alert(`Image upload failed: ${err.message}`);
                }
            });

            triggerBtn.addEventListener("click", () => {
                crudForm.reset();
                modeField.value = "create";
                idField.readOnly = false;
                idField.style.opacity = "1";
                document.getElementById("room-form-title").innerText = "Add New Sanctuary Room";
                formArea.classList.remove("hidden");
                updatePreviewThumbnails([]);
                idField.focus();
            });

            cancelBtn.addEventListener("click", () => {
                formArea.classList.add("hidden");
            });

            document.querySelectorAll(".btn-edit-room").forEach(btn => {
                btn.addEventListener("click", () => {
                    const roomId = btn.getAttribute("data-id");
                    const r = roomsCache.find(room => room.id === roomId);
                    if (!r) return;

                    idField.value = r.id;
                    idField.readOnly = true;
                    idField.style.opacity = "0.5";
                    nameField.value = r.name;
                    priceField.value = r.base_price;
                    capField.value = r.capacity;
                    bedField.value = r.bed_type;
                    viewField.value = r.view_type;
                    descField.value = r.description;
                    amenitiesField.value = r.amenities ? r.amenities.join(", ") : "";
                    imagesField.value = r.images ? r.images.join(", ") : "";
                    
                    updatePreviewThumbnails(r.images || []);

                    modeField.value = "edit";
                    document.getElementById("room-form-title").innerText = `Modify ${r.name} Properties`;
                    formArea.classList.remove("hidden");
                    nameField.focus();
                });
            });

            document.querySelectorAll(".btn-delete-room").forEach(btn => {
                btn.addEventListener("click", async () => {
                    const roomId = btn.getAttribute("data-id");
                    if (confirm(`Are you sure you want to completely delete Room: ${roomId}?`)) {
                        try {
                            await deleteRoom(roomId);
                            alert("Room deleted successfully.");
                            switchTab("rooms-mgr");
                        } catch (err) {
                            alert(`Error deleting room: ${err.message}`);
                        }
                    }
                });
            });

            crudForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                
                const roomData = {
                    id: idField.value.trim(),
                    name: nameField.value.trim(),
                    description: descField.value.trim(),
                    base_price: parseInt(priceField.value),
                    capacity: parseInt(capField.value),
                    bed_type: bedField.value.trim(),
                    view_type: viewField.value.trim(),
                    amenities: amenitiesField.value.split(",").map(a => a.trim()).filter(a => a),
                    images: imagesField.value.split(",").map(i => i.trim()).filter(i => i)
                };

                if (roomData.images.length === 0) {
                    roomData.images.push("suite_placeholder.webp");
                }

                try {
                    if (modeField.value === "create") {
                        await createRoom(roomData);
                        alert("Room created successfully!");
                    } else {
                        await updateRoom(roomData.id, roomData);
                        alert("Room updated successfully!");
                    }
                    formArea.classList.add("hidden");
                    switchTab("rooms-mgr");
                } catch (err) {
                    alert(`Action Failed: ${err.message}`);
                }
            });
        }

        // Tab: Stories/Blogs Manager (CRUD)
        async function renderStoriesManager() {
            const posts = await fetchBlogPosts();

            viewContent.innerHTML = `
                <div class="glass-panel" style="padding: 2rem;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 2rem; flex-wrap:wrap; gap:1rem;">
                        <h2 style="font-family: var(--font-body); font-size: 1.5rem;">Stories & Blog CMS</h2>
                        <button class="btn-primary" id="add-blog-trigger-btn">📖 Write New Story</button>
                    </div>

                    <div id="blog-form-area" class="hidden" style="margin-bottom: 3rem; padding: 2rem; border: 1px solid var(--glass-border); border-radius: var(--border-radius-md); background: rgba(0,0,0,0.25);">
                        <h3 id="blog-form-title" style="margin-bottom: 1.5rem; color: var(--accent-cyan);">Write Kinnaur Story</h3>
                        <form id="blog-crud-form">
                            <input type="hidden" id="blog-action-mode" value="create">
                            <input type="hidden" id="blog-id-field">
                            
                            <div class="form-group">
                                <label for="blog-title-field">Story Title</label>
                                <input type="text" id="blog-title-field" class="form-control" placeholder="Winter Snowfall in Kalpa" required>
                            </div>
                            
                            <div class="form-group" style="margin-top:1rem;">
                                <label for="blog-excerpt-field">Short Excerpt (Intro text)</label>
                                <input type="text" id="blog-excerpt-field" class="form-control" placeholder="A brief hook about coziness, tandoors, and winter folklore..." required>
                            </div>

                            <div class="form-group" style="margin-top:1rem;">
                                <label for="blog-content-field">Story Narrative Content</label>
                                <textarea id="blog-content-field" class="form-control" rows="8" placeholder="Narrate the local culture, scenic paths, guides, recipes, and seasonal features..." required></textarea>
                            </div>
                            
                            <div class="form-group" style="margin-top:1rem;">
                                <label for="blog-image-field">Display Image file (e.g. kalpa_guide.webp)</label>
                                <div style="display:flex; gap:0.5rem;">
                                    <input type="text" id="blog-image-field" class="form-control" placeholder="kalpa_guide.webp" required style="flex:1;">
                                    <label class="btn-secondary" style="margin:0; padding:0.6rem 1rem; cursor:pointer; display:flex; align-items:center; justify-content:center; white-space:nowrap;">
                                        📁 Upload Image
                                        <input type="file" id="blog-image-uploader" accept="image/*" style="display:none;">
                                    </label>
                                </div>
                            </div>

                            <div style="display:flex; gap:1rem; margin-top:2rem;">
                                <button type="submit" class="btn-primary" id="blog-save-btn">Publish Story</button>
                                <button type="button" class="btn-secondary" id="blog-cancel-btn">Cancel</button>
                            </div>
                        </form>
                    </div>

                    <div class="table-wrapper">
                        <table class="admin-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Title</th>
                                    <th>Excerpt</th>
                                    <th style="text-align:right;">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${posts.map(p => `
                                    <tr>
                                        <td style="font-size:0.85rem; color:var(--accent-cyan); white-space:nowrap;">📅 ${p.date}</td>
                                        <td><strong>${p.title}</strong></td>
                                        <td style="max-width:320px; font-size:0.85rem; color:var(--color-text-muted);">${p.excerpt}</td>
                                        <td style="text-align:right; white-space:nowrap;">
                                            <button class="btn-primary btn-edit-blog" data-id="${p.id}" style="padding:0.3rem 0.6rem; font-size:0.8rem; background:rgba(0,229,255,0.15); border:1px solid var(--accent-cyan); color:var(--accent-cyan); box-shadow:none;">Edit</button>
                                            <button class="btn-secondary btn-delete-blog" data-id="${p.id}" style="padding:0.3rem 0.6rem; font-size:0.8rem; border-color:var(--accent-magenta); color:var(--accent-magenta); margin-left:5px;">Delete</button>
                                        </td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;

            const formArea = document.getElementById("blog-form-area");
            const triggerBtn = document.getElementById("add-blog-trigger-btn");
            const cancelBtn = document.getElementById("blog-cancel-btn");
            const crudForm = document.getElementById("blog-crud-form");
            const idField = document.getElementById("blog-id-field");
            const titleField = document.getElementById("blog-title-field");
            const excerptField = document.getElementById("blog-excerpt-field");
            const contentField = document.getElementById("blog-content-field");
            const imageField = document.getElementById("blog-image-field");
            const modeField = document.getElementById("blog-action-mode");
            const blogImageUploader = document.getElementById("blog-image-uploader");

            blogImageUploader.addEventListener("change", async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                try {
                    const res = await uploadImage(file);
                    imageField.value = res.filename;
                    alert(`Image uploaded successfully to: ${res.filename}`);
                } catch (err) {
                    alert(`Image upload failed: ${err.message}`);
                }
            });

            triggerBtn.addEventListener("click", () => {
                crudForm.reset();
                modeField.value = "create";
                document.getElementById("blog-form-title").innerText = "Author Himalayan Story";
                formArea.classList.remove("hidden");
                titleField.focus();
            });

            cancelBtn.addEventListener("click", () => {
                formArea.classList.add("hidden");
            });

            document.querySelectorAll(".btn-edit-blog").forEach(btn => {
                btn.addEventListener("click", () => {
                    const postId = btn.getAttribute("data-id");
                    const p = posts.find(post => post.id === postId);
                    if (!p) return;

                    idField.value = p.id;
                    titleField.value = p.title;
                    excerptField.value = p.excerpt;
                    contentField.value = p.content;
                    imageField.value = p.image || "";
                    
                    modeField.value = "edit";
                    document.getElementById("blog-form-title").innerText = `Edit: ${p.title}`;
                    formArea.classList.remove("hidden");
                    titleField.focus();
                });
            });

            document.querySelectorAll(".btn-delete-blog").forEach(btn => {
                btn.addEventListener("click", async () => {
                    const postId = btn.getAttribute("data-id");
                    if (confirm("Delete this story permanently from Shanti blog database?")) {
                        try {
                            await deleteBlogPost(postId);
                            alert("Story deleted successfully.");
                            switchTab("stories-mgr");
                        } catch (err) {
                            alert(`Error deleting blog: ${err.message}`);
                        }
                    }
                });
            });

            crudForm.addEventListener("submit", async (e) => {
                e.preventDefault();

                const blogData = {
                    title: titleField.value.trim(),
                    excerpt: excerptField.value.trim(),
                    content: contentField.value.trim(),
                    image: imageField.value.trim(),
                    date: new Date().toISOString().split("T")[0]
                };

                try {
                    if (modeField.value === "create") {
                        await createBlogPost(blogData);
                        alert("Himalayan story published dynamically!");
                    } else {
                        await updateBlogPost(idField.value, blogData);
                        alert("Story details updated!");
                    }
                    formArea.classList.add("hidden");
                    switchTab("stories-mgr");
                } catch (err) {
                    alert(`Error: ${err.message}`);
                }
            });
        }

        // Tab: Bookings Manager
        async function renderBookingsManager() {
            const bookings = await fetchBookings();
            
            viewContent.innerHTML = `
                <div class="glass-panel" style="padding: 2rem;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
                        <h2 style="font-family: var(--font-body); font-size: 1.5rem;">Reservations Ledger</h2>
                        <input type="text" id="booking-search" class="form-control" placeholder="Search guests..." style="width: 250px; padding: 0.5rem 1rem;">
                    </div>
                    <div class="table-wrapper">
                        <table class="admin-table">
                            <thead>
                                <tr>
                                    <th>Booking ID</th>
                                    <th>Guest Details</th>
                                    <th>Sanctuary</th>
                                    <th>Dates (In - Out)</th>
                                    <th>Revenue</th>
                                    <th>Status</th>
                                    <th style="text-align: right;">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="bookings-table-rows">
                                <!-- Rows loaded dynamically -->
                            </tbody>
                        </table>
                    </div>
                </div>
            `;

            const rowsContainer = document.getElementById("bookings-table-rows");
            const searchInput = document.getElementById("booking-search");

            function populateTable(filteredBookings) {
                if (filteredBookings.length === 0) {
                    rowsContainer.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--color-text-muted);">No reservations found.</td></tr>`;
                    return;
                }

                rowsContainer.innerHTML = filteredBookings.map(b => {
                    const r = roomsCache.find(room => room.id === b.room_id) || { name: "Unknown" };
                    
                    let actionBtnHtml = "";
                    if (b.status === "confirmed") {
                        actionBtnHtml = `<button class="btn-primary btn-status-change" data-id="${b.id}" data-action="checked_in" style="padding: 0.25rem 0.5rem; font-size: 0.8rem; background: var(--accent-cyan); border:none; margin-left:5px;">Check In</button>`;
                    } else if (b.status === "checked_in") {
                        actionBtnHtml = `<button class="btn-primary btn-status-change" data-id="${b.id}" data-action="checked_out" style="padding: 0.25rem 0.5rem; font-size: 0.8rem; background: var(--accent-green); border:none; margin-left:5px;">Check Out</button>`;
                    }
                    
                    if (["pending", "confirmed"].includes(b.status)) {
                        actionBtnHtml += `<button class="btn-secondary btn-status-change" data-id="${b.id}" data-action="cancelled" style="padding: 0.25rem 0.5rem; font-size: 0.8rem; border-color: var(--accent-magenta); color: var(--accent-magenta); margin-left:5px;">Cancel</button>`;
                    }

                    return `
                        <tr>
                            <td style="font-family: monospace; font-weight: 700; color: var(--accent-cyan);">${b.id}</td>
                            <td>
                                <strong>${b.guest_name}</strong><br>
                                <span style="font-size: 0.8rem; color: var(--color-text-muted);">${b.guest_email}</span><br>
                                <span style="font-size: 0.8rem; color: var(--color-text-muted);">${b.guest_phone}</span>
                            </td>
                            <td>${r.name}</td>
                            <td>${b.check_in} <br> ${b.check_out}</td>
                            <td style="font-weight:600; color: var(--accent-amber);">₹${b.total_price.toLocaleString("en-IN")}</td>
                            <td><span class="status-badge badge-${b.status}">${b.status}</span></td>
                            <td style="text-align: right; white-space: nowrap;">
                                ${actionBtnHtml}
                            </td>
                        </tr>
                        ${b.special_requests ? `
                            <tr class="special-request-row" style="background: rgba(0,0,0,0.15);">
                                <td colspan="7" style="padding: 0.5rem 1.5rem; font-size: 0.85rem; color: var(--accent-amber);">
                                    📝 <strong>Special Request:</strong> ${b.special_requests}
                                </td>
                            </tr>
                        ` : ""}
                    `;
                }).join("");

                document.querySelectorAll(".btn-status-change").forEach(btn => {
                    btn.addEventListener("click", async () => {
                        const bId = btn.getAttribute("data-id");
                        const targetAction = btn.getAttribute("data-action");
                        
                        if (targetAction === "cancelled" && !confirm("Are you sure you want to cancel this reservation?")) {
                            return;
                        }

                        try {
                            await updateBookingStatus(bId, targetAction);
                            const updatedBookings = await fetchBookings();
                            populateTable(updatedBookings);
                        } catch (err) {
                            alert(`Action Failed: ${err.message}`);
                        }
                    });
                });
            }

            populateTable(bookings);

            searchInput.addEventListener("input", (e) => {
                const query = e.target.value.toLowerCase();
                const filtered = bookings.filter(b => 
                    b.guest_name.toLowerCase().includes(query) || 
                    b.id.toLowerCase().includes(query) ||
                    b.guest_email.toLowerCase().includes(query)
                );
                populateTable(filtered);
            });
        }

        // Tab: Availability Calendar Widget
        async function renderCalendarWidget() {
            const bookings = await fetchBookings();
            
            viewContent.innerHTML = `
                <div class="glass-panel" style="padding: 2rem;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 2rem; flex-wrap:wrap; gap: 1rem;">
                        <h2 style="font-family: var(--font-body); font-size: 1.5rem;">Inventory Availability Calendar</h2>
                        <div style="display:flex; gap: 1rem; align-items:center;">
                            <label for="calendar-room-select" style="font-size:0.9rem; color: var(--color-text-muted);">Filter by Room:</label>
                            <select id="calendar-room-select" class="form-control" style="width: 250px;">
                                ${roomsCache.map(r => `<option value="${r.id}">${r.name}</option>`).join("")}
                            </select>
                        </div>
                    </div>

                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1rem;">
                        <h3 id="calendar-month-name" style="font-family: var(--font-body); font-size: 1.2rem; color: var(--accent-cyan);">August 2026</h3>
                    </div>

                    <div class="calendar-grid" id="calendar-days-grid">
                        <div class="calendar-header-day">Sun</div>
                        <div class="calendar-header-day">Mon</div>
                        <div class="calendar-header-day">Tue</div>
                        <div class="calendar-header-day">Wed</div>
                        <div class="calendar-header-day">Thu</div>
                        <div class="calendar-header-day">Fri</div>
                        <div class="calendar-header-day">Sat</div>
                    </div>
                </div>
            `;

            const roomSelect = document.getElementById("calendar-room-select");
            const daysGrid = document.getElementById("calendar-days-grid");
            const monthHeader = document.getElementById("calendar-month-name");

            function drawCalendar(selectedRoomId) {
                const year = 2026;
                const month = 7;
                
                monthHeader.innerText = "August 2026";
                
                const headerCells = daysGrid.querySelectorAll(".calendar-header-day");
                daysGrid.innerHTML = "";
                headerCells.forEach(hc => daysGrid.appendChild(hc));

                const firstDayIndex = new Date(year, month, 1).getDay(); 
                
                for (let i = 0; i < firstDayIndex; i++) {
                    const dummyCell = document.createElement("div");
                    dummyCell.className = "calendar-day other-month";
                    daysGrid.appendChild(dummyCell);
                }

                for (let day = 1; day <= 31; day++) {
                    const cellDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    
                    const isBooked = bookings.some(b => {
                        if (b.room_id !== selectedRoomId || b.status === "cancelled") return false;
                        return cellDateStr >= b.check_in && cellDateStr < b.check_out;
                    });

                    const cell = document.createElement("div");
                    cell.className = `calendar-day ${isBooked ? 'booked' : 'available'}`;
                    cell.innerHTML = `<span>${day}</span>`;
                    
                    cell.addEventListener("click", () => {
                        const room = roomsCache.find(r => r.id === selectedRoomId);
                        alert(`Date: ${cellDateStr}\nStatus: ${isBooked ? 'Booked' : 'Available'}\nStandard Tariff: ₹${room.base_price}/night`);
                    });

                    daysGrid.appendChild(cell);
                }
            }

            if (roomsCache.length > 0) {
                drawCalendar(roomSelect.value);
            }

            roomSelect.addEventListener("change", (e) => {
                drawCalendar(e.target.value);
            });
        }

        // Tab: Dynamic Pricing Rule Manager
        async function renderPricingManager() {
            const rules = await fetchPricingRules();
            
            viewContent.innerHTML = `
                <div style="display:grid; grid-template-columns: 1fr 1.5fr; gap: 2rem; flex-wrap: wrap;">
                    <div class="glass-panel" style="padding: 2rem; height: fit-content;">
                        <h3 style="margin-bottom: 1.5rem; font-family: var(--font-body);">Add Seasonal Rate Adjustment</h3>
                        <form id="new-pricing-rule-form">
                            <div class="form-group">
                                <label for="rule-room">Sanctuary Room</label>
                                <select id="rule-room" class="form-control" required>
                                    ${roomsCache.map(r => `<option value="${r.id}">${r.name}</option>`).join("")}
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="rule-start">Start Date</label>
                                <input type="date" id="rule-start" class="form-control" required min="${new Date().toISOString().split('T')[0]}">
                            </div>
                            <div class="form-group">
                                <label for="rule-end">End Date</label>
                                <input type="date" id="rule-end" class="form-control" required>
                            </div>
                            <div class="form-group">
                                <label for="rule-price">Dynamic Tariff Rate (INR)</label>
                                <input type="number" id="rule-price" class="form-control" placeholder="8500" required min="100">
                            </div>
                            <div class="form-group">
                                <label for="rule-desc">Campaign / Season Label</label>
                                <input type="text" id="rule-desc" class="form-control" placeholder="Winter Snowfall peak demand rate" required>
                            </div>
                            <button type="submit" class="btn-primary" style="width:100%; margin-top:1rem;">Add Pricing Rule</button>
                        </form>
                    </div>

                    <div class="glass-panel" style="padding: 2rem;">
                        <h3 style="margin-bottom: 1.5rem; font-family: var(--font-body);">Configured Dynamic Tariffs</h3>
                        <div class="table-wrapper">
                            <table class="admin-table">
                                <thead>
                                    <tr>
                                        <th>Room</th>
                                        <th>Effective Dates</th>
                                        <th>Rate</th>
                                        <th>Label</th>
                                        <th style="text-align:right;">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${rules.length === 0 ? `<tr><td colspan="5" style="text-align:center; color: var(--color-text-muted);">No dynamic rules configured.</td></tr>` : rules.map(rule => {
                                        const r = roomsCache.find(room => room.id === rule.room_id) || { name: "Unknown" };
                                        return `
                                            <tr>
                                                <td><strong>${r.name}</strong></td>
                                                <td>${rule.start_date}<br>${rule.end_date}</td>
                                                <td style="color: var(--accent-cyan); font-weight:700;">₹${rule.dynamic_price.toLocaleString("en-IN")}</td>
                                                <td><span style="font-size:0.8rem; color:var(--color-text-muted);">${rule.description}</span></td>
                                                <td style="text-align:right;">
                                                    <button class="btn-secondary btn-delete-rule" data-id="${rule.id}" style="padding: 0.25rem 0.5rem; font-size: 0.8rem; border-color: var(--accent-magenta); color: var(--accent-magenta);">Delete</button>
                                                </td>
                                            </tr>
                                        `;
                                    }).join("")}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;

            const form = document.getElementById("new-pricing-rule-form");
            
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                
                const roomId = document.getElementById("rule-room").value;
                const startVal = document.getElementById("rule-start").value;
                const endVal = document.getElementById("rule-end").value;
                const priceVal = parseInt(document.getElementById("rule-price").value);
                const descVal = document.getElementById("rule-desc").value;

                if (endVal <= startVal) {
                    alert("End Date must be after Start Date");
                    return;
                }

                try {
                    await createPricingRule({
                        room_id: roomId,
                        start_date: startVal,
                        end_date: endVal,
                        dynamic_price: priceVal,
                        description: descVal
                    });
                    alert("Dynamic pricing rate rule added successfully!");
                    switchTab("pricing");
                } catch (err) {
                    alert(`Error: ${err.message}`);
                }
            });

            document.querySelectorAll(".btn-delete-rule").forEach(btn => {
                btn.addEventListener("click", async () => {
                    const ruleId = btn.getAttribute("data-id");
                    if (confirm("Delete this seasonal rate rule?")) {
                        try {
                            await deletePricingRule(ruleId);
                            switchTab("pricing");
                        } catch (err) {
                            alert(`Error: ${err.message}`);
                        }
                    }
                });
            });
        }

        // Tab: SEO Metadata Settings Manager
        async function renderSeoSettings() {
            const seo = await fetchSEOMetadata();
            
            viewContent.innerHTML = `
                <div class="glass-panel" style="padding: 2rem; max-width: 700px;">
                    <h2 style="font-family: var(--font-heading); margin-bottom: 0.5rem;">Global SEO & Metadata Configuration</h2>
                    <p style="color:var(--color-text-muted); margin-bottom: 1.5rem;">Configure page headers, search indexing text blocks, and keyword parameters dynamically.</p>
                    
                    <form id="admin-seo-form">
                        <div class="form-group">
                            <label for="seo-title">Meta Browser Title Tag</label>
                            <input type="text" id="seo-title" class="form-control" value="${seo.title}" required>
                        </div>
                        <div class="form-group">
                            <label for="seo-description">Meta Search Description</label>
                            <textarea id="seo-description" class="form-control" rows="4" required>${seo.description}</textarea>
                        </div>
                        <div class="form-group">
                            <label for="seo-keywords">Search Keywords (Comma separated)</label>
                            <input type="text" id="seo-keywords" class="form-control" value="${seo.keywords}" required>
                        </div>
                        <button type="submit" class="btn-primary" style="margin-top: 1.5rem; width:100%;">Save SEO Configuration</button>
                    </form>
                </div>
            `;

            const form = document.getElementById("admin-seo-form");
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                const t = document.getElementById("seo-title").value;
                const d = document.getElementById("seo-description").value;
                const k = document.getElementById("seo-keywords").value;

                try {
                    await updateSEOMetadata({ title: t, description: d, keywords: k });
                    document.title = t;
                    alert("SEO Metadata parameters stored successfully!");
                } catch (err) {
                    alert(`Error: ${err.message}`);
                }
            });
        }

        // Default trigger
        switchTab(currentTab);
    }
}
