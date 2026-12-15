
async function loadLayers() {
    const container = document.getElementById("layersContainer");
    const details = document.getElementById("layerDetails");

    try {
        const response = await fetch("/api/layers");
        if (!response.ok) throw new Error("Unable to load layers");

        const layers = await response.json();

        container.innerHTML = "";

        layers.forEach(layer => {
            const card = document.createElement("div");
            card.className = "layer-card";

            const heading = document.createElement("h3");
            heading.textContent = `${layer.number}. ${layer.name}`;

            const paragraph = document.createElement("p");
            paragraph.textContent = layer.description;

            card.append(heading, paragraph);

            card.addEventListener("click", () => {
                details.replaceChildren();

                const title = document.createElement("h2");
                title.textContent = layer.name;

                const description = document.createElement("p");
                description.textContent = layer.description;

                const example = document.createElement("p");
                example.textContent = "Examples: " + layer.example;

                details.append(title, description, example);
            });

            container.appendChild(card);
        });

    } catch (error) {
        details.textContent = "Error loading layers. Please refresh.";
    }
}

loadLayers();
