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
