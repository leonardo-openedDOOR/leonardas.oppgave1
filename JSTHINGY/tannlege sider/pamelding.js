
/* =========================
   1. HTML ELEMENTS
========================= */

const tripList = document.getElementById("trip-list");
const tripDetails = document.getElementById("trip-details");


/* =========================
   2. DATE FUNCTIONS
========================= */

// Convert YYYY-MM-DD into a Date object
function parseDate(dateString) {
    const [year, month, day] = dateString
        .split("-")
        .map(Number);

    return new Date(year, month - 1, day);
}


// Add days to a date
function addDays(date, days) {
    const newDate = new Date(date);

    newDate.setDate(newDate.getDate() + days);

    return newDate;
}


// Format dates in Norwegian
function formatDate(dateString) {
    const date = parseDate(dateString);

    return date.toLocaleDateString("nb-NO", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}


/* =========================
   3. FILTER UPCOMING TRIPS
========================= */

const today = new Date();
today.setHours(0, 0, 0, 0);

// Only show today's and future trips
const upcomingTrips = turer
    .filter(tur => {
        return parseDate(tur.dato) >= today;
    })
    .sort((a, b) => {
        return a.dato.localeCompare(b.dato) ||
               a.klokkeslett.localeCompare(b.klokkeslett);
    });


/* =========================
   4. DISPLAY TRIP LIST
========================= */

function displayTripList() {
    tripList.innerHTML = "";

    // If no trips are available
    if (upcomingTrips.length === 0) {
        const message = document.createElement("p");

        message.textContent =
            "Ingen kommende turer er planlagt.";

        tripList.appendChild(message);

        tripDetails.textContent =
            "Ingen turer tilgjengelige akkurat nå.";

        return;
    }

    // Create a button for each trip
    upcomingTrips.forEach(tur => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "trip-option";
        button.dataset.tripId = String(tur.id);
        button.setAttribute("aria-pressed", "false");

        // Trip name
        const title = document.createElement("strong");
        title.textContent = tur.navn;

        // Date and time
        const date = document.createElement("p");

        date.textContent =
            `${formatDate(tur.dato)} kl. ${tur.klokkeslett}`;

        // Available places
        const spaces = document.createElement("p");
        spaces.className = "trip-spaces";

        if (tur.ledigePlasser > 0) {
            spaces.textContent =
                `${tur.ledigePlasser} ledige plasser`;
        } else {
            spaces.textContent = "Fullbooket";
        }

        button.append(title, date, spaces);

        // Show details when trip is clicked
        button.addEventListener("click", () => {
            showTripDetails(tur);
        });

        tripList.appendChild(button);
    });
}


/* =========================
   5. DISPLAY TRIP DETAILS
========================= */

function showTripDetails(tur) {

    // Clear previous details
    tripDetails.innerHTML = "";

    // Highlight selected trip
    document.querySelectorAll(".trip-option")
        .forEach(button => {

            const selected =
                button.dataset.tripId === String(tur.id);

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );
        });

    // Trip title
    const title = document.createElement("h2");
    title.textContent = tur.navn;

    tripDetails.appendChild(title);

    // Helper function for displaying information
    function addInfo(label, value) {
        const p = document.createElement("p");

        const strong = document.createElement("strong");
        strong.textContent = label + ": ";

        p.appendChild(strong);
        p.appendChild(
            document.createTextNode(String(value))
        );

        tripDetails.appendChild(p);
    }

    // Show all trip information
    addInfo("Dato", formatDate(tur.dato));
    addInfo("Klokkeslett", tur.klokkeslett);
    addInfo("Turleder", tur.turleder);
    addInfo("Startsted", tur.startsted);
    addInfo("Rute", tur.rute);
    addInfo("Varighet", tur.varighet);
    addInfo("Ekstra info", tur.ekstraInfo || "Ingen");

    // Available places
    const status = document.createElement("div");
    status.className = "trip-status";

    if (tur.ledigePlasser > 0) {
        status.textContent =
            `${tur.ledigePlasser} av ${tur.maksPlasser} plasser ledige`;
    } else {
        status.textContent = "Turen er fullbooket";
        status.classList.add("full");
    }

    tripDetails.appendChild(status);

    // Weather forecast placeholder
    const fourDaysLater = addDays(today, 4);
    const tripDate = parseDate(tur.dato);

    if (tripDate >= today && tripDate < fourDaysLater) {
        const weather = document.createElement("div");

        weather.className = "registration-weather";
        weather.textContent =
            "🌤️ Værmelding: Kommer senere.";

        tripDetails.appendChild(weather);
    }

    // Registration button placeholder
    const registerButton = document.createElement("button");

    registerButton.type = "button";
    registerButton.className = "registration-button";
    registerButton.disabled = true;

    if (tur.ledigePlasser > 0) {
        registerButton.textContent =
            "Meld deg på (kommer senere)";
    } else {
        registerButton.textContent =
            "Ingen ledige plasser";
    }

    tripDetails.appendChild(registerButton);

    // Registration information
    const help = document.createElement("p");

    help.className = "registration-help";
    help.textContent =
        "Påmelding med ID-porten blir tilgjengelig senere.";

    tripDetails.appendChild(help);
}


/* =========================
   6. START PAGE
========================= */

// Display all upcoming trips
displayTripList();

// Automatically select the first trip
if (upcomingTrips.length > 0) {

    // Get trip ID from URL if available
    // Example: pamelding.html?id=2
    const params = new URLSearchParams(
        window.location.search
    );

    const selectedId = params.get("id");

    // Find matching trip
    const selectedTrip = upcomingTrips.find(tur => {
        return String(tur.id) === selectedId;
    });

    // Display selected trip or first trip
    showTripDetails(selectedTrip || upcomingTrips[0]);
}
