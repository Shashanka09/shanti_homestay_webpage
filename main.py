import os
import json
import uuid
import hashlib
from datetime import datetime, date, timedelta
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException, Request, UploadFile, File
from fastapi.responses import JSONResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

# Database path
DB_FILE = os.path.join(os.path.dirname(__file__), "db.json")

# Core Schemas
class Room(BaseModel):
    id: str
    name: str
    description: str
    base_price: int
    capacity: int
    bed_type: str
    view_type: str
    amenities: List[str]
    images: List[str]

class Booking(BaseModel):
    id: Optional[str] = None
    room_id: str
    guest_name: str
    guest_email: str
    guest_phone: str
    check_in: str  # YYYY-MM-DD
    check_out: str # YYYY-MM-DD
    total_price: int
    status: str = "pending" # pending, confirmed, cancelled, checked_in, checked_out, completed
    special_requests: Optional[str] = ""
    created_at: Optional[str] = None

class PricingRule(BaseModel):
    id: Optional[str] = None
    room_id: str
    start_date: str # YYYY-MM-DD
    end_date: str   # YYYY-MM-DD
    dynamic_price: int
    description: str

class Testimonial(BaseModel):
    id: Optional[str] = None
    guest_name: str
    rating: int = Field(..., ge=1, le=5)
    review_text: str
    date: str

class BlogPost(BaseModel):
    id: Optional[str] = None
    title: str
    excerpt: str
    content: str
    date: str
    image: str

class FAQ(BaseModel):
    id: Optional[str] = None
    question: str
    answer: str

class NearbyAttraction(BaseModel):
    id: Optional[str] = None
    name: str
    distance: str
    description: str

class SEOMetadata(BaseModel):
    title: str
    description: str
    keywords: str

class LoginRequest(BaseModel):
    username: str
    password: str

class UserRegister(BaseModel):
    username: str
    password: str
    role: str
    full_name: str

class OtaSubscription(BaseModel):
    id: Optional[str] = None
    room_id: str
    platform_name: str
    ical_url: str

class EmailTemplate(BaseModel):
    id: str
    name: str
    subject: str
    body_html: str

# Seed database with beautiful default details
DEFAULT_DB = {
    "rooms": [
        {
            "id": "room-1",
            "name": "Kailash view - 3 sharing",
            "description": "Spacious cedar-paneled sanctuary offering direct unobstructed views of the sacred Kinner Kailash peak. Equipped with high-speed Wi-Fi, electric heating pads, and private balcony.",
            "base_price": 1800,
            "capacity": 3,
            "bed_type": "1 King Bed + 1 Single Daybed",
            "view_type": "Panoramic Kinner Kailash Peak View",
            "amenities": ["Private Balcony", "Kinner Kailash View", "Wi-Fi (100Mbps)", "Geyser Hot Water", "Electric Heater", "Complimentary Kinnauri Tea"],
            "images": [
                "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=1000",
                "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1000",
                "https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=1000",
                "/images/kailash_suite_1.svg"
            ]
        },
        {
            "id": "room-2",
            "name": "Kailash view - 2 sharing",
            "description": "Cozy room designed for couples or duo travelers featuring large viewing windows looking onto the golden Kinner Kailash mountain range.",
            "base_price": 1500,
            "capacity": 2,
            "bed_type": "1 Queen Size Bed",
            "view_type": "Kinner Kailash Range & Sunset Vistas",
            "amenities": ["Mountain View Window", "Wi-Fi (100Mbps)", "En-suite Bathroom", "Electric Heating Pad", "Organic Tea Station"],
            "images": [
                "https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=1000",
                "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1000",
                "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1000",
                "/images/kailash_suite_2.svg"
            ]
        },
        {
            "id": "room-3",
            "name": "Mountain view - 3 sharing",
            "description": "Serene mountain view accommodation surrounded by Kinnaur's ancient pine forests. Features warm wood interiors and comfortable seating.",
            "base_price": 1600,
            "capacity": 3,
            "bed_type": "1 King Bed + 1 Twin Bed",
            "view_type": "Greater Himalayas & Deodar Pine Forest",
            "amenities": ["Forest & Mountain View", "Wi-Fi (100Mbps)", "Study Desk", "Geyser Hot Water", "Traditional Room Heater"],
            "images": [
                "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1000",
                "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1000",
                "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=1000",
                "/images/mountain_view_1.svg"
            ]
        },
        {
            "id": "room-4",
            "name": "Family room - 3 sharing",
            "description": "Comfortable and budget-friendly family room nestled right next to our organic apple orchards, offering quiet family stay environments.",
            "base_price": 1400,
            "capacity": 3,
            "bed_type": "3 Comfortable Single Beds / Family Layout",
            "view_type": "Apple Orchards & Garden Patio",
            "amenities": ["Orchard View", "Family Seating Area", "Wi-Fi (100Mbps)", "Modern Bathroom", "Fresh Orchard Welcome Drink"],
            "images": [
                "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1000",
                "https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=1000",
                "https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=1000",
                "/images/family_room_1.svg"
            ]
        }
    ],
    "bookings": [
        {
            "id": "b-1",
            "room_id": "room-1",
            "guest_name": "Aarav Sharma",
            "guest_email": "aarav.sharma@example.com",
            "guest_phone": "+91 98765 43210",
            "check_in": "2026-08-15",
            "check_out": "2026-08-20",
            "total_price": 37500,
            "status": "confirmed",
            "special_requests": "Need high-speed Wi-Fi check, and would love a bonfire one evening.",
            "created_at": "2026-07-10T14:30:00"
        }
    ],
    "pricing_rules": [
        {
            "id": "pr-1",
            "room_id": "room-1",
            "start_date": "2026-11-01",
            "end_date": "2026-12-31",
            "dynamic_price": 8500,
            "description": "Winter snowfall season dynamic pricing rate"
        }
    ],
    "testimonials": [
        {
            "id": "t-1",
            "guest_name": "Sarah Jenkins",
            "rating": 5,
            "review_text": "Staying at Shanti was a soul-stirring experience. Waking up to the glowing peaks of Kinner Kailash was magical. The home-cooked traditional food prepared by the family was delicious and authentic.",
            "date": "2026-06-25"
        },
        {
            "id": "t-2",
            "guest_name": "Vikram Rathore",
            "rating": 5,
            "review_text": "Excellent host hospitality and the Wi-Fi was rock-solid for remote work. The wood fire heater in the orchard cottage was the highlight of our chilly evenings. Highly recommended!",
            "date": "2026-07-02"
        }
    ],
    "blog_posts": [
        {
            "id": "blog-1",
            "title": "A Guide to Exploring Kalpa: Heritage, Temples, and Peaks",
            "excerpt": "Discover the hidden architectural gems of Kalpa village, its ancient Kinnauri temples, monasteries, and how to capture the golden peaks.",
            "content": "Kalpa, perched at 2,960m in the Kinnaur valley, is a sanctuary of peace. When you visit, take a walk through the narrow stone paths to the Hu-Bu-Lan-Kar monastery, founded by Rinchen Zangpo. Marvel at the unique fusion of Hindu and Buddhist architecture in the Narayana Temple. Here, pine scents blend with apple blossoms, making every path feel like a step into Himalayan history.",
            "date": "2026-06-18",
            "image": "kalpa_guide.webp"
        },
        {
            "id": "blog-2",
            "title": "Cozy Winter Traditions in Kinnaur",
            "excerpt": "How the locals keep warm during heavy snows with tandoors, Kinnauri herbal teas, and traditional weaving storytelling sessions.",
            "content": "Winters in Kalpa wrap the village in a thick blanket of pristine snow. Locals gather around the 'Tandoor' (a cast-iron wood heater), sipping 'Sura' or hot salted butter tea. Stories of folklore are passed down as weavers create colorful Kinnauri shawls. It is a season of quietude and coziness that must be experienced once in a lifetime.",
            "date": "2026-07-05",
            "image": "winter_kinnaur.webp"
        }
    ],
    "faqs": [
        {
            "id": "faq-1",
            "question": "How do I reach Shanti Home Stay in Kalpa?",
            "answer": "Kalpa is well connected by road from Shimla (approx. 220 km away). You can hire a private taxi or take a state transport bus (HRTC) from Shimla to Reckong Peo, which is the main town just 3 km below Kalpa. We can arrange reliable local taxi pickups from Shimla or Reckong Peo upon request."
        },
        {
            "id": "faq-2",
            "question": "Is high-speed Wi-Fi available for work?",
            "answer": "Yes, we have high-speed fiber internet (100 Mbps) with dual-band routers that cover the rooms and outdoor orchard spaces, supported by battery power backups to handle local power grid fluctuations."
        },
        {
            "id": "faq-3",
            "question": "What kind of meals are served at the homestay?",
            "answer": "We serve healthy, authentic home-cooked meals using organic vegetables and grains grown directly in our backyard. Guests can enjoy traditional Kinnauri specialties like Siddu, Rajma Madra, apricot chutneys, as well as standard North Indian and simple continental options."
        }
    ],
    "nearby_attractions": [
        {
            "id": "att-1",
            "name": "Roghi Village & Suicide Point",
            "distance": "4.5 km",
            "description": "Known for its sheer cliffs and dramatic drops, the road to Roghi offers gorgeous views of deep gorges, Kinnauri lifestyles, and traditional wooden structures."
        },
        {
            "id": "att-2",
            "name": "Hu-Bu-Lan-Kar Monastery",
            "distance": "1.2 km",
            "description": "An incredibly ancient and peaceful Buddhist monastery dating back to the 10th century, offering quiet spaces for prayer and meditation."
        },
        {
            "id": "att-3",
            "name": "Kinner Kailash View Point",
            "distance": "0.1 km (Right from our terrace!)",
            "description": "Witness the sacred 6,050m mountain changing colors from golden orange to deep red during sunset and sunrise."
        }
    ],
    "seo_metadata": {
        "title": "Shanti Home Stay Kalpa - Premium Himalayan Boutique Homestay",
        "description": "Experience luxurious comfort, warm local hospitality, organic Kinnauri food, and panoramic views of the Kinner Kailash range at Shanti Home Stay in Kalpa, Himachal Pradesh.",
        "keywords": "Shanti Home Stay Kalpa, Kinnaur boutique homestay, Kinner Kailash hotel, best homestay in Kalpa, Himachal luxury homestay"
    },
    "ota_sync_logs": [
        {"timestamp": "2026-07-12T08:00:00Z", "channel": "Booking.com", "status": "Success", "action": "Synced calendar events, 0 updates found."},
        {"timestamp": "2026-07-12T09:15:00Z", "channel": "Airbnb", "status": "Success", "action": "Imported booking (Air-83749) for room-2, locked dates 2026-09-01 to 2026-09-05."}
    ],
    "users": [
        {
            "username": "admin",
            "password_hash": "0f77b78fa888687ddcabad6921dd883f1fed172e4db5f6ace107108df536b804",
            "role": "owner",
            "full_name": "Suresh Shanti (Owner)"
        },
        {
            "username": "staff_member",
            "password_hash": "bba765242d264d7d1cad456c2a3b564f38d41160eb742aa4aae02d821fca9608",
            "role": "staff",
            "full_name": "Rohan Negi (Reception)"
        }
    ],
    "ota_subscriptions": [
        {
            "id": "sub-1",
            "room_id": "room-1",
            "platform_name": "Airbnb Sync",
            "ical_url": "https://www.airbnb.com/calendar/ical/room-1.ics"
        }
    ],
    "email_templates": [
        {
            "id": "tpl-booking",
            "name": "Booking Confirmation",
            "subject": "Your Premium Sanctuary is Confirmed - Shanti Home Stay",
            "body_html": "<h2>Greetings from Kalpa, {{guest_name}}!</h2><p>Your reservation for <strong>{{room_name}}</strong> has been secured for dates <strong>{{check_in}}</strong> to <strong>{{check_out}}</strong>.</p><p>Total Paid: {{total_price}}</p><p>Warm regards,<br>Shanti Family</p>"
        },
        {
            "id": "tpl-checkin",
            "name": "Guest Welcome Guide",
            "subject": "Welcome to Shanti Home Stay, Kalpa",
            "body_html": "<h2>Welcome to your Himalayan Home, {{guest_name}}!</h2><p>We are glad to host you today. The heater is turned on in {{room_name}} and siddu tea is waiting on the terrace.</p>"
        }
    ]
}

# Helper to load DB
def load_db() -> dict:
    if not os.path.exists(DB_FILE):
        save_db(DEFAULT_DB)
        return DEFAULT_DB
    try:
        with open(DB_FILE, "r") as f:
            data = json.load(f)
            # Guarantee existence of standard sections
            for key in DEFAULT_DB:
                if key not in data:
                    data[key] = DEFAULT_DB[key]
            return data
    except Exception:
        return DEFAULT_DB

# Helper to save DB
def save_db(data: dict):
    with open(DB_FILE, "w") as f:
        json.dump(data, f, indent=4)

app = FastAPI(title="Shanti Home Stay API")

# Initialize DB on load
db = load_db()

# Custom Pricing helper
def calculate_stay_price(room_id: str, check_in_str: str, check_out_str: str) -> int:
    database = load_db()
    room = next((r for r in database["rooms"] if r["id"] == room_id), None)
    if not room:
        return 0
    
    try:
        c_in = datetime.strptime(check_in_str, "%Y-%m-%d").date()
        c_out = datetime.strptime(check_out_str, "%Y-%m-%d").date()
    except ValueError:
        return room["base_price"]

    total = 0
    curr = c_in
    while curr < c_out:
        curr_str = curr.strftime("%Y-%m-%d")
        # Check pricing rules
        price = room["base_price"]
        for rule in database["pricing_rules"]:
            if rule["room_id"] == room_id:
                r_start = datetime.strptime(rule["start_date"], "%Y-%m-%d").date()
                r_end = datetime.strptime(rule["end_date"], "%Y-%m-%d").date()
                if r_start <= curr <= r_end:
                    price = rule["dynamic_price"]
                    break
        total += price
        curr = curr + timedelta(days=1)
    return total

# Availability checking logic
def is_room_available(room_id: str, check_in_str: str, check_out_str: str, skip_booking_id: Optional[str] = None) -> bool:
    database = load_db()
    c_in = datetime.strptime(check_in_str, "%Y-%m-%d").date()
    c_out = datetime.strptime(check_out_str, "%Y-%m-%d").date()
    
    for b in database["bookings"]:
        if b["room_id"] == room_id and b["status"] not in ["cancelled", "checked_out", "completed"]:
            if skip_booking_id and b["id"] == skip_booking_id:
                continue
            b_in = datetime.strptime(b["check_in"], "%Y-%m-%d").date()
            b_out = datetime.strptime(b["check_out"], "%Y-%m-%d").date()
            # Overlap condition: startA < endB and startB < endA
            if c_in < b_out and b_in < c_out:
                return False
    return True

# ----------------- ROOMS API -----------------
@app.get("/api/rooms")
def get_rooms(check_in: Optional[str] = None, check_out: Optional[str] = None):
    database = load_db()
    rooms_list = database["rooms"]
    
    result = []
    for r in rooms_list:
        available = True
        calc_price = r["base_price"]
        if check_in and check_out:
            available = is_room_available(r["id"], check_in, check_out)
            calc_price = calculate_stay_price(r["id"], check_in, check_out)
        
        result.append({
            **r,
            "available": available,
            "calculated_price": calc_price
        })
    return result

@app.post("/api/rooms")
def add_room(room: Room):
    database = load_db()
    if any(r["id"] == room.id for r in database["rooms"]):
        raise HTTPException(status_code=400, detail="Room ID already exists")
    database["rooms"].append(room.dict())
    save_db(database)
    return room

@app.put("/api/rooms/{room_id}")
def update_room(room_id: str, room: Room):
    database = load_db()
    for i, r in enumerate(database["rooms"]):
        if r["id"] == room_id:
            room_dict = room.dict()
            room_dict["id"] = room_id
            database["rooms"][i] = room_dict
            save_db(database)
            return room_dict
    raise HTTPException(status_code=404, detail="Room not found")

@app.delete("/api/rooms/{room_id}")
def delete_room(room_id: str):
    database = load_db()
    database["rooms"] = [r for r in database["rooms"] if r["id"] != room_id]
    save_db(database)
    return {"status": "success"}

# ----------------- BOOKINGS API -----------------
@app.get("/api/bookings")
def get_bookings():
    database = load_db()
    return database["bookings"]

@app.post("/api/bookings")
def create_booking(booking: Booking):
    database = load_db()
    
    # Check date validity
    try:
        c_in = datetime.strptime(booking.check_in, "%Y-%m-%d").date()
        c_out = datetime.strptime(booking.check_out, "%Y-%m-%d").date()
        if c_in < date.today():
            raise HTTPException(status_code=400, detail="Check-in date cannot be in the past")
        if c_out <= c_in:
            raise HTTPException(status_code=400, detail="Check-out must be at least one day after check-in")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format, use YYYY-MM-DD")

    # Double booking lock
    if not is_room_available(booking.room_id, booking.check_in, booking.check_out):
        raise HTTPException(status_code=409, detail="Selected dates are no longer available for this room.")

    # Calculate price automatically on backend
    calculated_total = calculate_stay_price(booking.room_id, booking.check_in, booking.check_out)
    
    new_id = f"shanti-{uuid.uuid4().hex[:6]}"
    new_booking = booking.dict()
    new_booking["id"] = new_id
    new_booking["total_price"] = calculated_total
    new_booking["status"] = "confirmed"  # Confirmed directly for the simulated demo flow
    new_booking["created_at"] = datetime.now().isoformat()
    
    database["bookings"].append(new_booking)
    save_db(database)
    return new_booking

@app.put("/api/bookings/{booking_id}/status")
def update_booking_status(booking_id: str, payload: Dict[str, str]):
    database = load_db()
    new_status = payload.get("status")
    if new_status not in ["pending", "confirmed", "cancelled", "checked_in", "checked_out", "completed"]:
         raise HTTPException(status_code=400, detail="Invalid booking status")
         
    for b in database["bookings"]:
        if b["id"] == booking_id:
            # If changing to a non-cancelled state, verify no conflict
            if new_status != "cancelled":
                if not is_room_available(b["room_id"], b["check_in"], b["check_out"], skip_booking_id=booking_id):
                    raise HTTPException(status_code=409, detail="Cannot change status: Room has a date conflict with another booking.")
            b["status"] = new_status
            save_db(database)
            return b
            
    raise HTTPException(status_code=404, detail="Booking not found")

# ----------------- PRICING RULES API -----------------
@app.get("/api/pricing-rules")
def get_pricing_rules():
    database = load_db()
    return database["pricing_rules"]

@app.post("/api/pricing-rules")
def add_pricing_rule(rule: PricingRule):
    database = load_db()
    rule_dict = rule.dict()
    rule_dict["id"] = f"pr-{uuid.uuid4().hex[:4]}"
    database["pricing_rules"].append(rule_dict)
    save_db(database)
    return rule_dict

@app.delete("/api/pricing-rules/{rule_id}")
def delete_pricing_rule(rule_id: str):
    database = load_db()
    database["pricing_rules"] = [r for r in database["pricing_rules"] if r["id"] != rule_id]
    save_db(database)
    return {"status": "success"}

# ----------------- TESTIMONIALS API -----------------
@app.get("/api/testimonials")
def get_testimonials():
    database = load_db()
    return database["testimonials"]

@app.post("/api/testimonials")
def add_testimonial(t: Testimonial):
    database = load_db()
    t_dict = t.dict()
    t_dict["id"] = f"t-{uuid.uuid4().hex[:4]}"
    t_dict["date"] = date.today().isoformat()
    database["testimonials"].insert(0, t_dict)  # Add to top
    save_db(database)
    return t_dict

# ----------------- BLOG API -----------------
@app.get("/api/blog")
def get_blogs():
    database = load_db()
    return database["blog_posts"]

@app.post("/api/blog")
def add_blog(post: BlogPost):
    database = load_db()
    post_dict = post.dict()
    post_dict["id"] = f"blog-{uuid.uuid4().hex[:4]}"
    post_dict["date"] = date.today().isoformat()
    database["blog_posts"].insert(0, post_dict)
    save_db(database)
    return post_dict

@app.put("/api/blog/{post_id}")
def update_blog(post_id: str, post: BlogPost):
    database = load_db()
    for i, p in enumerate(database["blog_posts"]):
        if p["id"] == post_id:
            post_dict = post.dict()
            post_dict["id"] = post_id
            database["blog_posts"][i] = post_dict
            save_db(database)
            return post_dict
    raise HTTPException(status_code=404, detail="Blog post not found")

@app.delete("/api/blog/{post_id}")
def delete_blog(post_id: str):
    database = load_db()
    database["blog_posts"] = [p for p in database["blog_posts"] if p["id"] != post_id]
    save_db(database)
    return {"status": "success"}

# ----------------- FAQ API -----------------
@app.get("/api/faqs")
def get_faqs():
    database = load_db()
    return database["faqs"]

@app.post("/api/faqs")
def add_faq(faq: FAQ):
    database = load_db()
    faq_dict = faq.dict()
    faq_dict["id"] = f"faq-{uuid.uuid4().hex[:4]}"
    database["faqs"].append(faq_dict)
    save_db(database)
    return faq_dict

# ----------------- NEARBY API -----------------
@app.get("/api/nearby")
def get_nearby():
    database = load_db()
    return database["nearby_attractions"]

# ----------------- SEO API -----------------
@app.get("/api/seo")
def get_seo():
    database = load_db()
    return database["seo_metadata"]

@app.put("/api/seo")
def update_seo(seo: SEOMetadata):
    database = load_db()
    database["seo_metadata"] = seo.dict()
    save_db(database)
    return seo

# ----------------- OTA SYNC API -----------------
@app.get("/api/ota/sync-logs")
def get_ota_logs():
    database = load_db()
    return database.get("ota_sync_logs", [])

@app.post("/api/ota/trigger-sync")
def trigger_ota_sync():
    database = load_db()
    
    # Block simulated calendar booking for Room 2
    airbnb_booking_exists = any(b["id"] == "ota-airbnb-1" for b in database["bookings"])
    action_msg = "Simulated iCal fetch. Synced availability matrices for all rooms."
    
    if not airbnb_booking_exists:
        new_ota_booking = {
            "id": "ota-airbnb-1",
            "room_id": "room-2",
            "guest_name": "OTA Guest (Airbnb)",
            "guest_email": "airbnb-guest@example.com",
            "guest_phone": "N/A (Synced via iCal)",
            "check_in": "2026-09-01",
            "check_out": "2026-09-05",
            "total_price": 18000,
            "status": "confirmed",
            "special_requests": "Synchronized from Airbnb iCal feed URL. Dates locked.",
            "created_at": datetime.now().isoformat()
        }
        database["bookings"].append(new_ota_booking)
        action_msg += " Imported 1 new booking (ota-airbnb-1) for Room 2 (Sept 1 - Sept 5)."
        
    new_log = {
        "timestamp": datetime.now().isoformat(),
        "channel": "iCal OTA Sync Manager",
        "status": "Success",
        "action": action_msg
    }
    
    if "ota_sync_logs" not in database:
        database["ota_sync_logs"] = []
    database["ota_sync_logs"].insert(0, new_log)
    save_db(database)
    return new_log

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

# ----------------- AUTH API -----------------
@app.post("/api/auth/register")
def register_user(user: UserRegister):
    database = load_db()
    if "users" not in database:
        database["users"] = []
    if any(u["username"] == user.username for u in database["users"]):
        raise HTTPException(status_code=400, detail="Username already registered")
        
    new_user = {
        "username": user.username,
        "password_hash": hash_password(user.password),
        "role": user.role,
        "full_name": user.full_name
    }
    database["users"].append(new_user)
    save_db(database)
    return {"status": "success", "username": user.username}

@app.post("/api/auth/login")
def admin_login(req: LoginRequest):
    database = load_db()
    if "users" not in database:
        # Fallback if somehow database doesn't have it seeded yet
        database["users"] = DEFAULT_DB["users"]
        save_db(database)
        
    hashed = hash_password(req.password)
    user = next((u for u in database["users"] if u["username"] == req.username and u["password_hash"] == hashed), None)
    if user:
        token = f"shanti_token_{user['username']}_{user['role']}"
        return {
            "status": "success",
            "token": token,
            "username": user["username"],
            "role": user["role"],
            "full_name": user["full_name"]
        }
    raise HTTPException(status_code=401, detail="Invalid username or password")

# ----------------- OTA ICAL EXPORTER -----------------
@app.get("/api/ota/ical/{room_id}.ics")
def export_ical(room_id: str):
    database = load_db()
    room = next((r for r in database["rooms"] if r["id"] == room_id), None)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
        
    ical_lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Shanti Home Stay//OTA iCal Feeds//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH"
    ]
    
    for b in database["bookings"]:
        if b["room_id"] == room_id and b["status"] not in ["cancelled"]:
            ci = b["check_in"].replace("-", "")
            co = b["check_out"].replace("-", "")
            created = b.get("created_at", "2026-07-12T08:00:00")[:19].replace("-", "").replace(":", "")
            
            ical_lines.extend([
                "BEGIN:VEVENT",
                f"UID:{b['id']}@shantihomestay.com",
                f"DTSTAMP:{created}Z",
                f"DTSTART;VALUE=DATE:{ci}",
                f"DTEND;VALUE=DATE:{co}",
                f"SUMMARY:Booked - Shanti Stay ({b['guest_name']})",
                "END:VEVENT"
            ])
            
    ical_lines.append("END:VCALENDAR")
    ical_content = "\r\n".join(ical_lines)
    
    from fastapi.responses import Response
    return Response(content=ical_content, media_type="text/calendar")

# ----------------- OTA SUBSCRIPTIONS API -----------------
@app.get("/api/ota/subscriptions")
def get_subscriptions():
    database = load_db()
    return database.get("ota_subscriptions", [])

@app.post("/api/ota/subscriptions")
def add_subscription(sub: OtaSubscription):
    database = load_db()
    if "ota_subscriptions" not in database:
        database["ota_subscriptions"] = []
    
    sub_dict = sub.dict()
    sub_id = f"sub-{uuid.uuid4().hex[:4]}"
    sub_dict["id"] = sub_id
    database["ota_subscriptions"].append(sub_dict)
    save_db(database)
    return sub_dict

@app.delete("/api/ota/subscriptions/{sub_id}")
def delete_subscription(sub_id: str):
    database = load_db()
    database["ota_subscriptions"] = [s for s in database.get("ota_subscriptions", []) if s["id"] != sub_id]
    save_db(database)
    return {"status": "success"}

# ----------------- EMAIL TEMPLATES API -----------------
@app.get("/api/templates")
def get_templates():
    database = load_db()
    return database.get("email_templates", [])

@app.put("/api/templates/{tpl_id}")
def update_template(tpl_id: str, tpl: EmailTemplate):
    database = load_db()
    if "email_templates" not in database:
        database["email_templates"] = []
    
    for i, t in enumerate(database["email_templates"]):
        if t["id"] == tpl_id:
            tpl_dict = tpl.dict()
            database["email_templates"][i] = tpl_dict
            save_db(database)
            return tpl_dict
            
    raise HTTPException(status_code=404, detail="Template not found")

# ----------------- UPLOAD API -----------------
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "static", "images")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.post("/api/upload/image")
async def upload_image(file: UploadFile = File(...)):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".jpg", ".jpeg", ".png", ".webp", ".gif"]:
        raise HTTPException(status_code=400, detail="Invalid image format. Allowed formats: JPG, JPEG, PNG, WEBP, GIF")
    
    # Save image with unique filename
    safe_name = f"uploaded_{uuid.uuid4().hex[:8]}_{os.path.basename(file.filename)}"
    file_path = os.path.join(UPLOAD_DIR, safe_name)
    
    try:
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)
        # return relative path as used in static mounting
        return {"status": "success", "filename": f"images/{safe_name}", "url": f"/images/{safe_name}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to write image to disk: {str(e)}")

# Serve Static files fallback and Mount Static Files
static_dir = os.path.join(os.path.dirname(__file__), "static")
if not os.path.exists(static_dir):
    os.makedirs(static_dir)

@app.get("/admin")
@app.get("/rooms")
@app.get("/gallery")
@app.get("/experiences")
@app.get("/about")
@app.get("/faq")
@app.get("/reviews")
@app.get("/blog")
@app.get("/contact")
def index_fallback():
    # Return main template for client-side routing fallback with no-cache headers
    index_path = os.path.join(static_dir, "index.html")
    if os.path.exists(index_path):
        with open(index_path, "r", encoding="utf-8") as f:
            return HTMLResponse(
                content=f.read(), 
                headers={"Cache-Control": "no-cache, no-store, must-revalidate", "Pragma": "no-cache"}
            )
    return HTMLResponse(content="<h1>Frontend Building...</h1>")

app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
