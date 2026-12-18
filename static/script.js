
const locationSelect = document.getElementById("location");
const form = document.getElementById("predictionForm");
const result = document.getElementById("result");
const predictBtn = document.getElementById("predictBtn");

// Load Bangalore locations from Flask
async function loadLocations() {

    try {
        const response = await fetch("/get_location_names");

        if (!response.ok) {
            throw new Error("Could not load locations");
        }

        const data = await response.json();

        locationSelect.innerHTML =
            '<option value="">Select Location</option>';

        data.locations.forEach(location => {

            const option = document.createElement("option");

            option.value = location;
            option.textContent = location;

            locationSelect.appendChild(option);
        });

    } catch (error) {

        locationSelect.innerHTML =
            '<option value="">Unable to load locations</option>';

        console.error(error);
    }
}

// Send property details to Flask
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const location = locationSelect.value;
    const sqft = Number(document.getElementById("sqft").value);
    const bhk = Number(document.getElementById("bhk").value);
    const bath = Number(document.getElementById("bath").value);

    if (!location || sqft <= 0 || bhk <= 0 || bath <= 0) {
        alert("Please enter valid property details.");
        return;
    }

    const propertyData = {
        location: location,
        total_sqft: sqft,
        bhk: bhk,
        bath: bath
    };

    predictBtn.disabled = true;
    predictBtn.textContent = "Calculating...";

    result.classList.remove("hidden");
    result.innerHTML = "Calculating your estimated price...";

    try {

        const response = await fetch("/predict_home_price", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(propertyData)

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Prediction failed");
        }

        result.innerHTML = `
            <h3>Estimated Property Price</h3>
            <div class="price">
                ₹${data.estimated_price} Lakhs
            </div>
            <p>Based on your property details</p>
        `;

    } catch (error) {

        result.innerHTML = `
            <h3>Something went wrong</h3>
            <p>${error.message}</p>
        `;

    } finally {

        predictBtn.disabled = false;
        predictBtn.textContent = "Predict Property Price →";
    }

});

// Initialize locations
loadLocations();
