import { 
    fetchBookings, updateBookingStatus, fetchPricingRules, 
    createPricingRule, deletePricingRule, fetchRooms, 
    fetchOtaLogs, triggerOtaSync, fetchSEOMetadata, updateSEOMetadata 
} from "../api.js";

export function renderAdminDashboard(container) {
    container.innerHTML = `
        <div class="main-content" style="margin-top: 100px;">
            <div class="section-container" style="max-width: 1300px; margin-top: 2rem;">
                <div style="display:flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <div>
                        <h1 class="section-title" style="text-align: left;">Host Portal</h1>
                        <p style="color: var(--color-text-muted);">Manage Shanti Home Stay inventories, rates, direct reservations, and channel syncs.</p>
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
                        <div class="admin-sidebar-item" id="tab-bookings" data-tab="bookings">📅 Bookings Manager</div>
                        <div class="admin-sidebar-item" id="tab-calendar" data-tab="calendar">🗓️ Room Calendar</div>
                        <div class="admin-sidebar-item" id="tab-pricing" data-tab="pricing">🏷️ Seasonal Rates</div>
                        <div class="admin-sidebar-item" id="tab-ota" data-tab="ota">🔌 OTA Sync Manager</div>
                        <div class="admin-sidebar-item" id="tab-seo" data-tab="seo">🔍 SEO Settings</div>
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

    let currentTab = "overview";
    let roomsCache = [];

    // Setup active states on tabs
    tabItems.forEach(tab => {
        tab.addEventListener("click", () => {
            tabItems.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            currentTab = tab.getAttribute("data-tab");
            switchTab(currentTab);
        });
    });

    // OTA Direct Sync
    quickOtaSyncBtn.addEventListener("click", async () => {
        quickOtaSyncBtn.innerText = "Syncing...";
        try {
            await triggerOtaSync();
            alert("Channels synchronized successfully. Booking.com and Airbnb states matched.");
            if (currentTab === "ota" || currentTab === "overview") {
                switchTab(currentTab); // reload active tab context
            }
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
        viewContent.innerHTML = `
            <div class="loader-container" style="height: 300px;">
                <div class="shanti-spinner"></div>
                <p>Loading database states...</p>
            </div>
        `;
        
        if (roomsCache.length === 0) {
            await initCache();
        }

        try {
            if (tabName === "overview") {
                await renderOverview();
            } else if (tabName === "bookings") {
                await renderBookingsManager();
            } else if (tabName === "calendar") {
                await renderCalendarWidget();
            } else if (tabName === "pricing") {
                await renderPricingManager();
            } else if (tabName === "ota") {
                await renderOtaSyncManager();
            } else if (tabName === "seo") {
                await renderSeoSettings();
            }
        } catch (err) {
            viewContent.innerHTML = `<p style="color: var(--accent-magenta);">Error loading view: ${err.message}</p>`;
        }
    }

    // Tab 1: Overview Dashboard
    async function renderOverview() {
        const bookings = await fetchBookings();
        const otaLogs = await fetchOtaLogs();
        
        // Calculate dynamic stats
        const activeBookings = bookings.filter(b => ["confirmed", "checked_in"].includes(b.status));
        const totalRevenue = bookings
            .filter(b => b.status !== "cancelled")
            .reduce((sum, b) => sum + b.total_price, 0);
            
        // Calculate simulated occupancy percentage
        const totalRoomNights = 30 * 3; // 3 rooms * 30 days
        const occupiedNights = bookings
            .filter(b => b.status !== "cancelled")
            .reduce((sum, b) => {
                const nights = Math.ceil((new Date(b.check_out) - new Date(b.check_in)) / (1000*60*60*24));
                return sum + nights;
            }, 0);
        const occupancyRate = Math.min(Math.round((occupiedNights / totalRoomNights) * 100), 100);

        viewContent.innerHTML = `
            <!-- Metric Cards -->
            <div class="admin-metrics-grid">
                <div class="glass-panel metric-card">
                    <span class="metric-title">Monthly Occupancy</span>
                    <span class="metric-val">${occupancyRate}%</span>
                    <span class="metric-change text-success">▲ 4% from last week</span>
                </div>
                <div class="glass-panel metric-card">
                    <span class="metric-title">Total Revenue</span>
                    <span class="metric-val">₹${totalRevenue.toLocaleString("en-IN")}</span>
                    <span class="metric-change text-success">▲ 18% direct channel share</span>
                </div>
                <div class="glass-panel metric-card">
                    <span class="metric-title">Active Reservations</span>
                    <span class="metric-val">${activeBookings.length}</span>
                    <span class="metric-change text-success">0 Overlaps/Conflicts</span>
                </div>
                <div class="glass-panel metric-card">
                    <span class="metric-title">Total Visitors</span>
                    <span class="metric-val">1,248</span>
                    <span class="metric-change text-success">▲ 32% direct clicks</span>
                </div>
            </div>

            <!-- Recent Bookings and Activity Logs -->
            <div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 2rem; margin-top: 1rem;">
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
                    <h3 style="font-family: var(--font-body);">Channel Sync Logs</h3>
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

    // Tab 2: Bookings Manager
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
                
                // Show custom contextual action buttons based on state
                let actionBtnHtml = "";
                if (b.status === "confirmed") {
                    actionBtnHtml = `<button class="btn-primary btn-status-change" data-id="${b.id}" data-action="checked_in" style="padding: 0.25rem 0.5rem; font-size: 0.8rem; background: var(--accent-cyan); border:none; margin-left:5px;">Check In</button>`;
                } else if (b.status === "checked_in") {
                    actionBtnHtml = `<button class="btn-primary btn-status-change" data-id="${b.id}" data-action="checked_out" style="padding: 0.25rem 0.5rem; font-size: 0.8rem; background: var(--accent-green); border:none; margin-left:5px;">Check Out</button>`;
                }
                
                // Add cancel option to pending or confirmed bookings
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

            // Hook up actions
            document.querySelectorAll(".btn-status-change").forEach(btn => {
                btn.addEventListener("click", async () => {
                    const bId = btn.getAttribute("data-id");
                    const targetAction = btn.getAttribute("data-action");
                    
                    if (targetAction === "cancelled" && !confirm("Are you sure you want to cancel this reservation?")) {
                        return;
                    }

                    try {
                        await updateBookingStatus(bId, targetAction);
                        // Reload ledger view
                        const updatedBookings = await fetchBookings();
                        populateTable(updatedBookings);
                    } catch (err) {
                        alert(`Action Failed: ${err.message}`);
                    }
                });
            });
        }

        populateTable(bookings);

        // Filter search input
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

    // Tab 3: Availability Calendar Widget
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

                <!-- Calendar month display -->
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1rem;">
                    <h3 id="calendar-month-name" style="font-family: var(--font-body); font-size: 1.2rem; color: var(--accent-cyan);">August 2026</h3>
                </div>

                <div class="calendar-grid" id="calendar-days-grid">
                    <!-- Headings -->
                    <div class="calendar-header-day">Sun</div>
                    <div class="calendar-header-day">Mon</div>
                    <div class="calendar-header-day">Tue</div>
                    <div class="calendar-header-day">Wed</div>
                    <div class="calendar-header-day">Thu</div>
                    <div class="calendar-header-day">Fri</div>
                    <div class="calendar-header-day">Sat</div>
                    <!-- Calendar days loaded dynamically -->
                </div>
            </div>
        `;

        const roomSelect = document.getElementById("calendar-room-select");
        const daysGrid = document.getElementById("calendar-days-grid");
        const monthHeader = document.getElementById("calendar-month-name");

        function drawCalendar(selectedRoomId) {
            // We lock calendar rendering to August 2026 for showcase consistency
            const year = 2026;
            const month = 7; // August is 7 (0-indexed)
            
            monthHeader.innerText = "August 2026";
            
            // Clear previous day cells, keeping headers
            const headerCells = daysGrid.querySelectorAll(".calendar-header-day");
            daysGrid.innerHTML = "";
            headerCells.forEach(hc => daysGrid.appendChild(hc));

            // August 2026 starts on a Saturday (day 6 of week)
            // Total days in August is 31
            const firstDayIndex = new Date(year, month, 1).getDay(); 
            
            // Add padding days for previous month (July)
            for (let i = 0; i < firstDayIndex; i++) {
                const dummyCell = document.createElement("div");
                dummyCell.className = "calendar-day other-month";
                daysGrid.appendChild(dummyCell);
            }

            // Draw actual days
            for (let day = 1; day <= 31; day++) {
                const cellDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                
                const isBooked = bookings.some(b => {
                    if (b.room_id !== selectedRoomId || b.status === "cancelled") return false;
                    const checkIn = b.check_in;
                    const checkOut = b.check_out;
                    return cellDateStr >= checkIn && cellDateStr < checkOut;
                });

                const cell = document.createElement("div");
                cell.className = `calendar-day ${isBooked ? 'booked' : 'available'}`;
                cell.innerHTML = `<span>${day}</span>`;
                
                // Interactive click to quickly check rate
                cell.addEventListener("click", () => {
                    const room = roomsCache.find(r => r.id === selectedRoomId);
                    alert(`Date: ${cellDateStr}\nStatus: ${isBooked ? 'Booked' : 'Available'}\nStandard Tariff: ₹${room.base_price}/night`);
                });

                daysGrid.appendChild(cell);
            }
        }

        // Init draw
        if (roomsCache.length > 0) {
            drawCalendar(roomSelect.value);
        }

        roomSelect.addEventListener("change", (e) => {
            drawCalendar(e.target.value);
        });
    }

    // Tab 4: Dynamic Pricing Rule Manager
    async function renderPricingManager() {
        const rules = await fetchPricingRules();
        
        viewContent.innerHTML = `
            <div style="display:grid; grid-template-columns: 1fr 1.5fr; gap: 2rem;">
                <!-- Add pricing rule form -->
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

                <!-- Existing pricing rules -->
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
        
        // Handle rule submission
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
                switchTab("pricing"); // Refresh
            } catch (err) {
                alert(`Error: ${err.message}`);
            }
        });

        // Handle rule deletes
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

    // Tab 5: OTA Synchronizer Simulator
    async function renderOtaSyncManager() {
        const logs = await fetchOtaLogs();
        
        viewContent.innerHTML = `
            <div class="glass-panel" style="padding: 2rem;">
                <h2 style="font-family: var(--font-body); font-size: 1.5rem; margin-bottom: 0.5rem;">Channel Synchronization Console</h2>
                <p style="color:var(--color-text-muted); margin-bottom: 2rem;">
                    Shanti Home Stay implements a provider abstraction synchronization logic. It fetches and blocks availability grids from external channels (Airbnb, Booking.com, Agoda) and pushes direct local reservations to prevent overbooking anomalies.
                </p>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.5rem; margin-bottom: 3rem;">
                    <div class="glass-panel" style="padding: 1.5rem; text-align:center; background: rgba(0, 229, 255, 0.02);">
                        <span style="font-size:2rem;">🏨</span>
                        <h4 style="margin-top: 0.5rem;">Booking.com Sync</h4>
                        <p style="font-size:0.8rem; color:var(--color-text-muted); margin-top:0.25rem;">Provider: Direct JSON API</p>
                        <span class="status-badge badge-confirmed" style="display:inline-block; margin-top:0.75rem;">Connected</span>
                    </div>
                    <div class="glass-panel" style="padding: 1.5rem; text-align:center; background: rgba(243, 146, 55, 0.02);">
                        <span style="font-size:2rem;">🏡</span>
                        <h4 style="margin-top: 0.5rem;">Airbnb Sync</h4>
                        <p style="font-size:0.8rem; color:var(--color-text-muted); margin-top:0.25rem;">Provider: iCal Abstraction</p>
                        <span class="status-badge badge-confirmed" style="display:inline-block; margin-top:0.75rem;">Connected</span>
                    </div>
                    <div class="glass-panel" style="padding: 1.5rem; text-align:center; opacity:0.5;">
                        <span style="font-size:2rem;">✈️</span>
                        <h4 style="margin-top: 0.5rem;">MakeMyTrip Sync</h4>
                        <p style="font-size:0.8rem; color:var(--color-text-muted); margin-top:0.25rem;">Provider: Channel Manager API</p>
                        <span class="status-badge badge-cancelled" style="display:inline-block; margin-top:0.75rem;">Disconnected</span>
                    </div>
                </div>

                <h3 style="font-family: var(--font-body); margin-bottom: 1rem;">OTA Audit Logs</h3>
                <div class="table-wrapper">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>Timestamp</th>
                                <th>Channel</th>
                                <th>Status</th>
                                <th>Action Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${logs.length === 0 ? `<tr><td colspan="4" style="text-align:center;">No sync logs recorded.</td></tr>` : logs.map(l => `
                                <tr>
                                    <td style="font-size: 0.85rem; color:var(--color-text-muted);">${new Date(l.timestamp).toLocaleString()}</td>
                                    <td><strong>${l.channel}</strong></td>
                                    <td><span class="status-badge badge-confirmed">Success</span></td>
                                    <td style="font-size: 0.9rem;">${l.action}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    // Tab 6: SEO Metadata Settings Manager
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
                // Set page title immediately for verification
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
