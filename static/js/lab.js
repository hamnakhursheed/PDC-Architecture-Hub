
const simulationForm = document.getElementById("simulationForm");
const message = document.getElementById("simulationMessage");
const table = document.getElementById("simulationsTable");

async function loadSimulations() {
    try {
        const response = await fetch("/api/simulations");
        if (!response.ok) throw new Error("Could not load records");

        const simulations = await response.json();
        table.innerHTML = "";

        simulations.forEach(item => {
            const row = document.createElement("tr");

            const values = [
                item.id,
                item.architecture,
                item.title
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "btn";

            deleteButton.addEventListener("click", () => {
                deleteSimulation(item.id);
            });

            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);
            table.appendChild(row);
        });

        if (simulations.length === 0) {
            table.innerHTML =
                "<tr><td colspan='4'>No simulations saved yet.</td></tr>";
        }

    } catch (error) {
        message.textContent = "Unable to load simulations.";
    }
}

simulationForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const data = {
        architecture: document.getElementById("architecture").value,
        title: document.getElementById("simulationTitle").value,
        description: document.getElementById("simulationDescription").value
    };

    try {
        const response = await fetch("/api/simulate", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.error);

        message.textContent = "Simulation saved successfully!";
        simulationForm.reset();
        loadSimulations();

    } catch (error) {
        message.textContent = error.message;
    }
});

async function deleteSimulation(id) {
    if (!confirm("Are you sure you want to delete this simulation?")) {
        return;
    }

    try {
        const response = await fetch(`/api/simulation/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Delete failed");

        message.textContent = "Simulation deleted successfully.";
        loadSimulations();

    } catch (error) {
        message.textContent = error.message;
    }
}

document.getElementById("refreshSimulations")
    .addEventListener("click", loadSimulations);

loadSimulations();
