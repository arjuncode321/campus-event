const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const today = new Date(); today.setHours(0, 0, 0, 0);
const isoDate = (offset) => { const d = new Date(today); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); };
const seedEvents = [
  { id: 1, title: "Tathva 2026", category: "Technical", date: isoDate(4), time: "09:00", venue: "NIT Calicut", capacity: 1000, description: "A celebration of technology, innovation and culture. Explore technical exhibitions, competitions, talks and exciting experiences organised by the campus community.", organiser: "Tathva Organising Committee", registrations: 420, Image: "eventrapphotos/tathva.png" },
  { id: 2, title: "War Room", category: "Cultural", date: isoDate(9), time: "14:00", venue: "Main Auditorium", capacity: 180, description: "A campus discussion and debate event where students exchange ideas, examine current affairs and develop their public-speaking skills.", organiser: "Student Affairs", registrations: 84 },
  { id: 3, title: "Inter-Hostel Football", category: "Sports", date: isoDate(12), time: "16:30", venue: "Sports Ground", capacity: 120, description: "Bring your team spirit to the inter-hostel football tournament. Cheer for your hostel and enjoy a day of friendly competition.", organiser: "Sports Council", registrations: 96 },
  { id: 4, title: "Robotics Workshop", category: "Workshop", date: isoDate(17), time: "10:00", venue: "Mechanical Engineering Lab", capacity: 60, description: "An introductory hands-on workshop covering robotics concepts, basic mechanisms and collaborative problem solving.", organiser: "Robotics Club", registrations: 60 },
  { id: 5, title: "Photography Walk", category: "Other", date: isoDate(22), time: "07:00", venue: "Central Campus", capacity: 40, description: "Explore campus through your camera and learn to notice interesting details, light and composition.", organiser: "Arts Club", registrations: 18 }
];
let events = JSON.parse(localStorage.getItem("campusEvents") || "null") || seedEvents;
let registrations = JSON.parse(localStorage.getItem("campusRegistrations") || "[]");
let cancelled = JSON.parse(localStorage.getItem("campusCancelled") || "[]");
let tickets = JSON.parse(localStorage.getItem("campusTickets") || "[]");
let activeTab = "upcoming";
let currentEventId = null;
const icons = { Technical: "⌘", Cultural: "♫", Sports: "⚽", Workshop: "⚙", Other: "✦" };
const save = () => {
    localStorage.setItem("campusEvents", JSON.stringify(events));
    localStorage.setItem("campusRegistrations", JSON.stringify(registrations));
    localStorage.setItem("campusCancelled", JSON.stringify(cancelled));
    localStorage.setItem("campusTickets", JSON.stringify(tickets));
};
const dateLabel = d => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const categoryClass = c => c.toLowerCase();
const isPast = e => new Date(e.date + "T23:59:59") < new Date();
const isFull = e => e.registrations >= e.capacity;
const toast = message => { const el = $("#toast"); el.textContent = message; el.classList.add("show"); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove("show"), 2600); };
const eventImages = {
    1: "eventrapphotos/tathva.jpg",
    2: "eventrapphotos/war-room.jpg",
    3: "eventrapphotos/football.jpg",
    4: "eventrapphotos/robotics.jpg",
    5: "eventrapphotos/photography.jpg"
};
function showPage(name) { $$(".page").forEach(p => p.classList.toggle("active", p.id === `page-${name}`)); $$(".nav-link[data-page]").forEach(b => b.classList.toggle("active", b.dataset.page === name)); window.scrollTo({ top: 0, behavior: "smooth" }); if (name === "events") renderEvents(); if (name === "my-events") renderMyEvents(); if (name === "organiser") renderOrganiser(); if (name === "admin") renderAdmin(); if (name === "home") renderHome(); }

function eventCard(e) {
    const left = Math.max(0, e.capacity - e.registrations);

    const image = eventImages[e.id] || "";

    return `
        <article class="event-card">

            <div class="event-art event-image">

                <img
                    src="${image}"
                    alt="${escapeHTML(e.title)}"
                    loading="lazy"
                >

                <div class="event-image-overlay"></div>

                <strong>${escapeHTML(e.title)}</strong>

            </div>

            <div class="event-body">

                <span class="category-pill ${categoryClass(e.category)}">
                    ${e.category}
                </span>

                <h3>${escapeHTML(e.title)}</h3>

                <div class="event-meta">
                    <span>▣ ${dateLabel(e.date)} · ${e.time}</span>
                    <span>⌖ ${escapeHTML(e.venue)}</span>
                </div>

                <div class="event-bottom">
                    <span class="capacity">${left} seats left</span>

                    <button class="small-link" data-details="${e.id}">
                        View details →
                    </button>
                </div>

            </div>

        </article>
    `;
}
function getTicket(eventId) {
    return tickets.find(ticket => ticket.eventId === Number(eventId));
}
// Create a new ticket
function createTicketRecord(event) {
    const attendeeName = prompt("Enter the attendee name:");

    if (!attendeeName || !attendeeName.trim()) {
        return null;
    }

    const ticket = {
        eventId: event.id,
        eventTitle: event.title,
        attendeeName: attendeeName.trim(),
        ticketNumber: "EVT-" + Date.now(),
        token: crypto.randomUUID(),
        createdAt: new Date().toISOString()
    };

    tickets.push(ticket);
    save();

    return ticket;
}


// Display the QR ticket
function displayTicket(eventId) {
    const ticket = getTicket(eventId);

    if (!ticket) return;

    const ticketArea = document.querySelector("#ticket-area");

    if (!ticketArea) return;

    ticketArea.innerHTML = `
        <div class="ticket-panel">

            <h2>Your Eventra Ticket</h2>

            <div id="ticket-qr"></div>

            <div class="ticket-information">
                <p><strong>Attendee:</strong>
                ${escapeHTML(ticket.attendeeName)}</p>

                <p><strong>Ticket Number:</strong>
                ${escapeHTML(ticket.ticketNumber)}</p>

                <p><strong>Event:</strong>
                ${escapeHTML(ticket.eventTitle)}</p>
            </div>

        </div>
    `;

    const qrData = JSON.stringify({
        type: "EVENTRA_TICKET",
        eventId: ticket.eventId,
        attendeeName: ticket.attendeeName,
        ticketNumber: ticket.ticketNumber,
        token: ticket.token
    });

    new QRCode(document.querySelector("#ticket-qr"), {
        text: qrData,
        width: 180,
        height: 180
    });
}
function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function renderHome() { const upcoming = events.filter(e => !isPast(e)).sort((a, b) => a.date.localeCompare(b.date)); $("#featured-events").innerHTML = upcoming.slice(0, 3).map(eventCard).join("") || empty("No upcoming events", "Check back soon for new campus events."); $("#home-total").textContent = events.length; $("#home-open").textContent = upcoming.filter(e => !isFull(e)).length; $("#home-registered").textContent = registrations.length; }
function renderEvents() { const q = ($("#event-search").value || $("#global-search").value).trim().toLowerCase(), cat = $("#category-filter").value, date = $("#date-filter").value, sort = $("#sort-filter").value; let list = events.filter(e => (!q || (e.title + " " + e.venue + " " + e.description).toLowerCase().includes(q)) && (cat === "all" || e.category === cat) && (date === "all" || (date === "past" ? isPast(e) : !isPast(e)))); list.sort((a, b) => sort === "name" ? a.title.localeCompare(b.title) : sort === "latest" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)); $("#all-events").innerHTML = list.map(eventCard).join("") || empty("No events found", "Try changing your search or filters."); $("#results-count").textContent = `${list.length} event${list.length === 1 ? "" : "s"}`; }

function openDetails(id) {
    const e = events.find(x => x.id === Number(id));

    if (!e) return;

    currentEventId = e.id;

    const registered = registrations.includes(e.id);
    const full = isFull(e);

    $("#event-details").innerHTML = `
        <article class="detail-card">

            <div class="detail-banner ${categoryClass(e.category)}">
                <span class="category-pill">${e.category}</span>
                <h1>${escapeHTML(e.title)}</h1>
            </div>

            <div class="detail-content">

                <div>
                    <h3>About this event</h3>

                    <p>${escapeHTML(e.description)}</p>

                    <div class="detail-facts">
                        <span>▣ &nbsp;${dateLabel(e.date)} at ${e.time}</span>
                        <span>⌖ &nbsp;${escapeHTML(e.venue)}</span>
                        <span>♙ &nbsp;Organised by ${escapeHTML(e.organiser)}</span>
                        <span>▤ &nbsp;Capacity: ${e.capacity} participants</span>
                    </div>
                </div>

                <aside class="register-box">

                    <span class="eyebrow">REGISTRATION</span>

                    <strong>
                        ${Math.max(0, e.capacity - e.registrations)}
                        <small style="font-size:11px;font-weight:500">
                            seats left
                        </small>
                    </strong>

                    <p>${e.registrations} of ${e.capacity} registrations</p>

                    ${
                        isPast(e)
                        ? '<button class="btn secondary" disabled>Event has ended</button>'
                        : registered
                        ? '<button class="btn secondary" id="detail-cancel">Cancel registration</button>'
                        : `<button class="btn primary" id="detail-register" ${full ? "disabled" : ""}>${full ? "Event full" : "Register now →"}</button>`
                    }

                    <p style="margin-top:12px">
                        Please check the event details before registering.
                    </p>

                </aside>

            </div>

        </article>

        ${registered ? '<div id="ticket-area"></div>' : ''}
    `;

    showPage("details");

    // Display the QR ticket if the student is registered
    if (registered) {
        const existingTicket = getTicket(e.id);

        if (existingTicket) {
            displayTicket(e.id);
        } else {
            $("#ticket-area").innerHTML = `
                <div class="ticket-panel">
                    <h2>Your registration is confirmed!</h2>
                    <p>Generate your QR ticket below.</p>
                    <button class="btn primary" id="generate-ticket">
                        Generate QR Ticket
                    </button>
                </div>
            `;

            $("#generate-ticket").addEventListener("click", () => {
                const ticket = createTicketRecord(e);

                if (ticket) {
                    displayTicket(e.id);
                }
            });
        }
    }

    $("#detail-register")?.addEventListener("click", () => {
        register(currentEventId);
    });

    $("#detail-cancel")?.addEventListener("click", () => {
        cancelRegistration(currentEventId);
    });
}

function register(id) {

    const e = events.find(x => x.id === id);

    if (!e || isPast(e) || isFull(e) || registrations.includes(id)) {
        toast("Registration is not available.");
        return;
    }

    // Create the attendee's ticket
    const ticket = createTicketRecord(e);

    if (!ticket) {
        return;
    }

    // Save the registration
    e.registrations++;

    registrations.push(id);

    save();

    toast("Registration successful!");

    // Open event details and show the QR ticket
    openDetails(id);
}

function cancelRegistration(id) {

    const e = events.find(x => x.id === id);

    if (!e || !registrations.includes(id)) return;

    e.registrations = Math.max(0, e.registrations - 1);

    registrations = registrations.filter(x => x !== id);

    cancelled.push(id);

    // Remove the cancelled event's ticket
    tickets = tickets.filter(ticket => ticket.eventId !== id);

    save();

    toast("Registration cancelled.");

    renderMyEvents();
}

function renderMyEvents() { const list = activeTab === "cancelled" ? cancelled.map(id => events.find(e => e.id === id)).filter(Boolean) : registrations.map(id => events.find(e => e.id === id)).filter(e => e && (activeTab === "past" ? isPast(e) : !isPast(e))); $("#upcoming-count").textContent = registrations.map(id => events.find(e => e.id === id)).filter(e => e && !isPast(e)).length; $$(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === activeTab)); $("#my-events-list").innerHTML = list.length ? list.map(e => `<div class="my-event-row"><div class="mini-art ${categoryClass(e.category)}">${icons[e.category] || "✦"}</div><div class="my-event-info"><h3>${escapeHTML(e.title)}</h3><p>▣ ${dateLabel(e.date)} · ${e.time} &nbsp; · &nbsp; ⌖ ${escapeHTML(e.venue)}</p></div><button class="small-link" data-details="${e.id}">View details</button>${activeTab === "upcoming" ? `<button class="icon-button danger" data-cancel="${e.id}" title="Cancel registration">×</button>` : ""}</div>`).join("") : empty(activeTab === "cancelled" ? "No cancelled registrations" : "Nothing to show here", activeTab === "upcoming" ? "Explore events and register to see them here." : "Your events will appear here."); }
function renderOrganiser() { const mine = events; $("#org-event-count").textContent = mine.length; $("#org-reg-count").textContent = mine.reduce((n, e) => n + e.registrations, 0); $("#org-capacity").textContent = mine.reduce((n, e) => n + e.capacity, 0); $("#organiser-table").innerHTML = mine.map(e => `<tr><td class="table-title">${escapeHTML(e.title)}</td><td>${dateLabel(e.date)}</td><td>${e.registrations} / ${e.capacity}</td><td><span class="status ${isFull(e) ? "full" : ""}">${isPast(e) ? "Past" : isFull(e) ? "Full" : "Active"}</span></td><td><div class="table-actions"><button class="icon-button" data-edit="${e.id}" title="Edit">✎</button><button class="icon-button danger" data-delete="${e.id}" title="Delete">⌫</button></div></td></tr>`).join("") || '<tr><td colspan="5">No events created yet.</td></tr>'; }
function openForm(id = null) { const e = events.find(x => x.id === id); $("#event-form").reset(); $("#edit-event-id").value = e?.id || ""; $("#form-title").textContent = e ? "Edit event" : "Create a new event"; if (e) { $("#form-title-input").value = e.title; $("#form-category").value = e.category; $("#form-date").value = e.date; $("#form-time").value = e.time; $("#form-venue").value = e.venue; $("#form-capacity").value = e.capacity; $("#form-description").value = e.description; } $("#event-form-panel").classList.remove("hidden"); $("#event-form-panel").scrollIntoView({ behavior: "smooth", block: "start" }); }
function renderAdmin() { const regs = events.reduce((n, e) => n + e.registrations, 0); $("#admin-events").textContent = events.length; $("#admin-registrations").textContent = regs; $("#admin-full").textContent = events.filter(isFull).length; $("#admin-table").innerHTML = events.map(e => `<tr><td class="table-title">${escapeHTML(e.title)}</td><td>${escapeHTML(e.organiser)}</td><td>${dateLabel(e.date)}</td><td>${e.registrations} / ${e.capacity}</td><td><span class="status ${isFull(e) ? "full" : ""}">${isPast(e) ? "Past" : isFull(e) ? "Full" : "Active"}</span></td></tr>`).join(""); }
function empty(title, message) { return `<div class="empty-state" style="grid-column:1/-1"><strong>${title}</strong>${message}</div>`; }
document.addEventListener("click", e => { const nav = e.target.closest("[data-page]"); if (nav) { e.preventDefault(); showPage(nav.dataset.page); return; } const go = e.target.closest("[data-go]"); if (go) { showPage(go.dataset.go); return; } const details = e.target.closest("[data-details]"); if (details) { openDetails(details.dataset.details); return; } const cancel = e.target.closest("[data-cancel]"); if (cancel) { cancelRegistration(Number(cancel.dataset.cancel)); return; } const edit = e.target.closest("[data-edit]"); if (edit) { openForm(Number(edit.dataset.edit)); return; } const del = e.target.closest("[data-delete]"); if (del && confirm("Delete this event? This cannot be undone.")) { events = events.filter(x => x.id !== Number(del.dataset.delete)); registrations = registrations.filter(id => id !== Number(del.dataset.delete)); cancelled = cancelled.filter(id => id !== Number(del.dataset.delete)); tickets = tickets.filter(ticket => ticket.eventId !== Number(del.dataset.delete)); save(); renderOrganiser(); toast("Event deleted."); } });
$$(".tab").forEach(t => t.addEventListener("click", () => { activeTab = t.dataset.tab; renderMyEvents(); }));
["event-search", "category-filter", "date-filter", "sort-filter"].forEach(id => $("#" + id).addEventListener("input", renderEvents));
$("#global-search").addEventListener("input", () => { showPage("events"); $("#event-search").value = $("#global-search").value; renderEvents(); });
$("#new-event-btn").addEventListener("click", () => openForm()); $("#close-form").addEventListener("click", () => $("#event-form-panel").classList.add("hidden")); $("#cancel-form").addEventListener("click", () => $("#event-form-panel").classList.add("hidden"));
$("#event-form").addEventListener("submit", e => { e.preventDefault(); const id = Number($("#edit-event-id").value); const data = { title: $("#form-title-input").value.trim(), category: $("#form-category").value, date: $("#form-date").value, time: $("#form-time").value, venue: $("#form-venue").value.trim(), capacity: Number($("#form-capacity").value), description: $("#form-description").value.trim() }; if (data.capacity < 1 || !data.title || !data.description) { toast("Please complete all required fields."); return; } if (id) { const old = events.find(x => x.id === id); Object.assign(old, data); old.capacity = Math.max(data.capacity, old.registrations); } else { events.push({ id: Date.now(), ...data, organiser: "You", registrations: 0 }); } save(); $("#event-form-panel").classList.add("hidden"); renderOrganiser(); toast(id ? "Event updated." : "Event created successfully."); });
$("#reset-demo").addEventListener("click", () => { if (confirm("Reset all demo changes and registrations?")) { events = seedEvents.map(e => ({ ...e })); registrations = []; cancelled = []; tickets = []; save(); showPage("home"); toast("Demo data reset."); } });
renderHome();
