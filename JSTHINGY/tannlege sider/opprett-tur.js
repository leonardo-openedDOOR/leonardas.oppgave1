
/* =========================
   1. GET HTML ELEMENTS
========================= */

const form = document.getElementById("trip-form");
const preview = document.getElementById("trip-preview");
const dateInput = document.getElementById("dato");


/* =========================
   2. SET MINIMUM DATE
========================= */

// Get today's local date
const today = new Date();

const year = today.getFullYear();
const month = String(today.getMonth() + 1).padStart(2, "0");
const day = String(today.getDate()).padStart(2, "0");

dateInput.min = `${year}-${month}-${day}`;


/* =========================
   3. FORM SUBMISSION
========================= */

form.addEventListener("submit", function(event) {

    // Stop the page from refreshing
    event.preventDefault();

    // Collect form information
    const formData = new FormData(form);

    const newTrip = {
        navn: formData.get("navn").trim(),
        dato: formData.get("dato"),
        klokkeslett: formData.get("klokkeslett"),
        turleder: formData.get("turleder").trim(),
        startsted: formData.get("startsted").trim(),
        rute: formData.get("rute").trim(),
        varighet: formData.get("varighet"),
        maksPlasser: Number(formData.get("maksPlasser")),
        ledigePlasser: Number(formData.get("maksPlasser")),
        ekstraInfo: formData.get("ekstraInfo").trim()
    };

    // Validate information
    if (
        !newTrip.navn ||
        !newTrip.turleder ||
        !newTrip.startsted ||
        !newTrip.rute
    ) {
        alert("Fyll inn alle obligatoriske felt.");
        return;
    }

    if (newTrip.maksPlasser < 1 ||
        newTrip.maksPlasser > 100) {
        alert("Antall plasser må være mellom 1 og 100.");
        return;
    }

    // Show the preview
    showPreview(newTrip);
});


/* =========================
   4. DISPLAY PREVIEW
========================= */

function showPreview(tur) {

    // Clear previous preview
    preview.innerHTML = "";

    const heading = document.createElement("h2");
    heading.textContent = "Forhåndsvisning – ikke lagret";

    preview.appendChild(heading);

    function addDetail(label, value) {
        const p = document.createElement("p");

        const strong = document.createElement("strong");
        strong.textContent = label + ": ";

        p.appendChild(strong);
        p.appendChild(document.createTextNode(value));

        preview.appendChild(p);
    }

    addDetail("Navn", tur.navn);
    addDetail("Dato", tur.dato);
    addDetail("Klokkeslett", tur.klokkeslett);
    addDetail("Turleder", tur.turleder);
    addDetail("Startsted", tur.startsted);
    addDetail("Rute", tur.rute);
    addDetail("Varighet", tur.varighet);
    addDetail("Maks plasser", String(tur.maksPlasser));
    addDetail("Ekstra info", tur.ekstraInfo || "Ingen");

    preview.hidden = false;
}
