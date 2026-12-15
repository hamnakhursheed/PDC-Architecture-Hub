
async function loadNodes() {
    const container = document.getElementById("nodesContainer");
    const details = document.getElementById("nodeDetails");

    try {
        const response = await fetch("/api/distributed-nodes");

        if (!response.ok) {
            throw new Error("Unable to load nodes");
        }

        const nodes = await response.json();
        container.innerHTML = "";

        nodes.forEach(node => {
            const card = document.createElement("div");
            card.className = "node-card";

            const title = document.createElement("h3");
            title.textContent = node.name;

            const paragraph = document.createElement("p");
            paragraph.textContent = node.description;

            card.append(title, paragraph);

            card.addEventListener("click", () => {
                details.replaceChildren();

                const heading = document.createElement("h2");
                heading.textContent = node.name;

                const description = document.createElement("p");
                description.textContent = node.description;

                const example = document.createElement("p");
                example.textContent = "Example: " + node.example;

                details.append(heading, description, example);
            });

            container.appendChild(card);
        });

    } catch (error) {
        details.textContent = "Unable to load distributed nodes.";
    }
}

loadNodes();
