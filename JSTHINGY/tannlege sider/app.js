
/* =========================
   1. HTML ELEMENTS
========================= */

const week1 = document.getElementById("week1-trips");
const week2 = document.getElementById("week2-trips");

const nextBtn = document.getElementById("next-week");
const prevBtn = document.getElementById("previous-week");

const modal = document.getElementById("trip-modal");
const modalContent = document.getElementById("modal-content");
const closeModalBtn = document.getElementById("close-modal");

let weekOffset = 0;


/* =========================
   2. DATE FUNCTIONS
========================= */

// Find Monday of the selected week
function getMonday(date) {
    const monday = new Date(date);

    const day = (monday.getDay() + 6) % 7;

    monday.setDate(monday.getDate() - day);
    monday.setHours(0, 0, 0, 0);

    return monday;
}


// Add or subtract days
function addDays(date, days) {
    const newDate = new Date(date);

    newDate.setDate(newDate.getDate() + days);

    return newDate;
}


// Convert YYYY-MM-DD into a Date object
function parseDate(dateString) {
    const [year, month, day] = dateString
        .split("-")
        .map(Number);

    return new Date(year, month - 1, day);
}


// Format the week heading
function formatWeek(date) {
    const end = addDays(date, 6);

    const startText = date.toLocaleDateString("nb-NO", {
        day: "numeric",
        month: "short"
    });

    const endText = end.toLocaleDateString("nb-NO", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

    return `${startText} – ${endText}`;
}


/* =========================
   3. FILTER TRIPS
========================= */

function getTripsForWeek(startDate) {
    const endDate = addDays(startDate, 7);

    return turer.filter(tur => {
        const tripDate = parseDate(tur.dato);

        return tripDate >= startDate &&
               tripDate < endDate;
    });
}


/* =========================
   4. DISPLAY TRIPS
========================= */

function displayTrips(container, trips) {
    container.innerHTML = "";

    // No trips available
    if (trips.length === 0) {
        const message = document.createElement("p");
        message.textContent = "Ingen turer denne uka.";

        container.appendChild(message);
        return;
    }

    // Sort trips by date and time
    const sortedTrips = [...trips].sort((a, b) => {
        return a.dato.localeCompare(b.dato) ||
               a.klokkeslett.localeCompare(b.klokkeslett);
    });

    // Create a card for each trip
    sortedTrips.forEach(tur => {
        const card = document.createElement("button");

        card.type = "button";
        card.className = "trip-card";

        // Trip name
        const name = document.createElement("strong");
        name.textContent = tur.navn;

        // Date and time
        const info = document.createElement("p");
        const date = parseDate(tur.dato);

        info.textContent =
            `${date.toLocaleDateString("nb-NO")} kl. ${tur.klokkeslett}`;

        // Available spaces
        const spaces = document.createElement("p");

        if (tur.ledigePlasser > 0) {
            spaces.textContent =
                `${tur.ledigePlasser} ledige plasser`;
        } else {
            spaces.textContent = "Fullbooket";
        }

        // Add content to card
        card.append(name, info, spaces);

        // Open modal when clicked
        card.addEventListener("click", () => {
            showTrip(tur);
        });

        container.appendChild(card);
    });
}


/* =========================
   5. RENDER CALENDAR
========================= */

function renderCalendar() {
    const today = new Date();
    const monday = getMonday(today);

    // Calculate selected weeks
    const firstWeek = addDays(monday, weekOffset * 7);
    const secondWeek = addDays(firstWeek, 7);

    // Get trips for each week
    const firstTrips = getTripsForWeek(firstWeek);
    const secondTrips = getTripsForWeek(secondWeek);

    // Display trips
    displayTrips(week1, firstTrips);
    displayTrips(week2, secondTrips);

    // Update week titles
    const week1Title = document.getElementById("week1-title");
    const week2Title = document.getElementById("week2-title");

    week1Title.textContent =
        `${weekOffset === 0 ? "Denne uka" : "Ukeplan"}: ${formatWeek(firstWeek)}`;

    week2Title.textContent =
        `${weekOffset === 0 ? "Neste uke" : "Ukeplan"}: ${formatWeek(secondWeek)}`;

    // Disable previous button on current week
    prevBtn.disabled = weekOffset === 0;
}


/* =========================
   6. WEATHER CHECK
========================= */

function isTripSoon(tripDateString) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tripDate = parseDate(tripDateString);
    const fourDaysLater = addDays(today, 4);

    // Today and the next 3 calendar days
    return tripDate >= today &&
           tripDate < fourDaysLater;
}


/* =========================
   7. TRIP DETAILS MODAL
========================= */

function showTrip(tur) {
    modalContent.innerHTML = "";

    // Trip title
    const title = document.createElement("h2");
    title.textContent = tur.navn;

    modalContent.appendChild(title);

    // Reusable information function
    function addInfo(label, value) {
        const p = document.createElement("p");

        const strong = document.createElement("strong");
        strong.textContent = label + ": ";

        p.appendChild(strong);
        p.appendChild(document.createTextNode(value));

        modalContent.appendChild(p);
    }

    // Display trip details
    addInfo(
        "Dato",
        parseDate(tur.dato).toLocaleDateString("nb-NO")
    );

    addInfo("Klokkeslett", tur.klokkeslett);
    addInfo("Turleder", tur.turleder);
    addInfo("Startsted", tur.startsted);
    addInfo("Rute", tur.rute);
    addInfo("Varighet", tur.varighet);
    addInfo("Ekstra info", tur.ekstraInfo);

    // Available spaces
    addInfo(
        "Ledige plasser",
        `${tur.ledigePlasser} av ${tur.maksPlasser}`
    );

    // Weather placeholder
    if (isTripSoon(tur.dato)) {
        const weather = document.createElement("div");

        weather.className = "weather-box";
        weather.textContent =
            "🌤️ Værmelding: Kommer senere.";

        modalContent.appendChild(weather);
    }

    // Registration placeholder
    const signupButton = document.createElement("button");

    signupButton.className = "signup-btn";
    signupButton.type = "button";

    if (tur.ledigePlasser > 0) {
        signupButton.textContent =
            "Meld deg på (kommer senere)";
    } else {
        signupButton.textContent =
            "Ingen ledige plasser";
    }

    // Disabled until backend is implemented
    signupButton.disabled = true;

    modalContent.appendChild(signupButton);

    // Open modal
    modal.showModal();
}


/* =========================
   8. EVENT LISTENERS
========================= */

// Only run calendar code on pages that contain it
if (week1 && week2 && nextBtn && prevBtn && modal && modalContent && closeModalBtn) {

    // Next week
    nextBtn.addEventListener("click", () => {
        weekOffset++;
        renderCalendar();
    });

    // Previous week
    prevBtn.addEventListener("click", () => {
        if (weekOffset > 0) {
            weekOffset--;
            renderCalendar();
        }
    });

    // Close modal
    closeModalBtn.addEventListener("click", () => {
        modal.close();
    });

    // Start calendar when page loads
    renderCalendar();
}
