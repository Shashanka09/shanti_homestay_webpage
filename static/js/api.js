// API Service Layer for Shanti Home Stay

const API_BASE = ""; // Relative paths since frontend is hosted by FastAPI

export async function fetchRooms(checkIn = "", checkOut = "") {
    let url = `${API_BASE}/api/rooms`;
    if (checkIn && checkOut) {
        url += `?check_in=${checkIn}&check_out=${checkOut}`;
    }
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch rooms availability");
    return await res.json();
}

export async function createBooking(bookingData) {
    const res = await fetch(`${API_BASE}/api/bookings`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(bookingData)
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || "Booking failed. Please try again.");
    }
    return await res.json();
}

export async function fetchBookings() {
    const res = await fetch(`${API_BASE}/api/bookings`);
    if (!res.ok) throw new Error("Failed to fetch bookings list");
    return await res.json();
}

export async function updateBookingStatus(bookingId, status) {
    const res = await fetch(`${API_BASE}/api/bookings/${bookingId}/status`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || "Failed to update booking status");
    }
    return await res.json();
}

export async function fetchPricingRules() {
    const res = await fetch(`${API_BASE}/api/pricing-rules`);
    if (!res.ok) throw new Error("Failed to fetch pricing rules");
    return await res.json();
}

export async function createPricingRule(ruleData) {
    const res = await fetch(`${API_BASE}/api/pricing-rules`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(ruleData)
    });
    if (!res.ok) throw new Error("Failed to create pricing rule");
    return await res.json();
}

export async function deletePricingRule(ruleId) {
    const res = await fetch(`${API_BASE}/api/pricing-rules/${ruleId}`, {
        method: "DELETE"
    });
    if (!res.ok) throw new Error("Failed to delete pricing rule");
    return await res.json();
}

export async function fetchTestimonials() {
    const res = await fetch(`${API_BASE}/api/testimonials`);
    if (!res.ok) throw new Error("Failed to fetch testimonials");
    return await res.json();
}

export async function createTestimonial(testimonialData) {
    const res = await fetch(`${API_BASE}/api/testimonials`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(testimonialData)
    });
    if (!res.ok) throw new Error("Failed to submit review");
    return await res.json();
}

export async function fetchBlogPosts() {
    const res = await fetch(`${API_BASE}/api/blog`);
    if (!res.ok) throw new Error("Failed to fetch blog stories");
    return await res.json();
}

export async function createBlogPost(postData) {
    const res = await fetch(`${API_BASE}/api/blog`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(postData)
    });
    if (!res.ok) throw new Error("Failed to publish blog post");
    return await res.json();
}

export async function fetchFAQs() {
    const res = await fetch(`${API_BASE}/api/faqs`);
    if (!res.ok) throw new Error("Failed to fetch FAQs");
    return await res.json();
}

export async function createFAQ(faqData) {
    const res = await fetch(`${API_BASE}/api/faqs`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(faqData)
    });
    if (!res.ok) throw new Error("Failed to add FAQ");
    return await res.json();
}

export async function fetchNearbyAttractions() {
    const res = await fetch(`${API_BASE}/api/nearby`);
    if (!res.ok) throw new Error("Failed to fetch nearby attractions");
    return await res.json();
}

export async function fetchSEOMetadata() {
    const res = await fetch(`${API_BASE}/api/seo`);
    if (!res.ok) throw new Error("Failed to fetch SEO metadata");
    return await res.json();
}

export async function updateSEOMetadata(seoData) {
    const res = await fetch(`${API_BASE}/api/seo`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(seoData)
    });
    if (!res.ok) throw new Error("Failed to update SEO metadata");
    return await res.json();
}

export async function fetchOtaLogs() {
    const res = await fetch(`${API_BASE}/api/ota/sync-logs`);
    if (!res.ok) throw new Error("Failed to fetch OTA logs");
    return await res.json();
}

export async function triggerOtaSync() {
    const res = await fetch(`${API_BASE}/api/ota/trigger-sync`, {
        method: "POST"
    });
    if (!res.ok) throw new Error("Failed to trigger OTA sync");
    return await res.json();
}

export async function adminLogin(username, password) {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || "Authentication failed");
    }
    return await res.json();
}

export async function createRoom(roomData) {
    const res = await fetch(`${API_BASE}/api/rooms`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(roomData)
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || "Failed to create room");
    }
    return await res.json();
}

export async function updateRoom(roomId, roomData) {
    const res = await fetch(`${API_BASE}/api/rooms/${roomId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(roomData)
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || "Failed to update room");
    }
    return await res.json();
}

export async function deleteRoom(roomId) {
    const res = await fetch(`${API_BASE}/api/rooms/${roomId}`, {
        method: "DELETE"
    });
    if (!res.ok) throw new Error("Failed to delete room");
    return await res.json();
}

export async function updateBlogPost(postId, postData) {
    const res = await fetch(`${API_BASE}/api/blog/${postId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(postData)
    });
    if (!res.ok) throw new Error("Failed to update blog post");
    return await res.json();
}

export async function deleteBlogPost(postId) {
    const res = await fetch(`${API_BASE}/api/blog/${postId}`, {
        method: "DELETE"
    });
    if (!res.ok) throw new Error("Failed to delete blog post");
    return await res.json();
}

export async function registerUser(userData) {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || "Registration failed");
    }
    return await res.json();
}

export async function fetchOtaSubscriptions() {
    const res = await fetch(`${API_BASE}/api/ota/subscriptions`);
    if (!res.ok) throw new Error("Failed to fetch OTA subscriptions");
    return await res.json();
}

export async function createOtaSubscription(subData) {
    const res = await fetch(`${API_BASE}/api/ota/subscriptions`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(subData)
    });
    if (!res.ok) throw new Error("Failed to configure OTA channel");
    return await res.json();
}

export async function deleteOtaSubscription(subId) {
    const res = await fetch(`${API_BASE}/api/ota/subscriptions/${subId}`, {
        method: "DELETE"
    });
    if (!res.ok) throw new Error("Failed to delete OTA channel link");
    return await res.json();
}

export async function fetchEmailTemplates() {
    const res = await fetch(`${API_BASE}/api/templates`);
    if (!res.ok) throw new Error("Failed to fetch email templates");
    return await res.json();
}

export async function updateEmailTemplate(tplId, tplData) {
    const res = await fetch(`${API_BASE}/api/templates/${tplId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(tplData)
    });
    if (!res.ok) throw new Error("Failed to save email template configuration");
    return await res.json();
}

export async function uploadImage(file) {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE}/api/upload/image`, {
        method: "POST",
        body: formData
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || "Failed to upload image");
    }
    return await res.json();
}
