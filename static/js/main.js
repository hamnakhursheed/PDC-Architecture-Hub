
// =====================================
// PDC Architecture Hub - Main JavaScript
// =====================================

// Show notification messages
function showMessage(elementId, message, type = "success") {
    const element = document.getElementById(elementId);

    if (!element) return;

    element.textContent = message;
    element.className = `message ${type}`;
}

// Common API request function
async function apiRequest(url, method = "GET", body = null) {
    const options = {
        method: method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Something went wrong!");
    }

    return data;
}

// Format date and time
function formatDate(date) {
    return new Date(date).toLocaleString();
}

// Run when page loads
document.addEventListener("DOMContentLoaded", function () {
    console.log("PDC Architecture Hub loaded successfully!");
});
