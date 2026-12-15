
const questions = [
    {
        question: "Which layer is responsible for displaying information to users?",
        options: ["Database Layer", "Presentation Layer", "Data Access Layer", "Network Layer"],
        answer: 1
    },
    {
        question: "Which layer contains the main application rules and logic?",
        options: ["Presentation Layer", "Database Layer", "Business Logic Layer", "Hardware Layer"],
        answer: 2
    },
    {
        question: "What is the main purpose of the Data Access Layer?",
        options: [
            "Display web pages",
            "Communicate with the database",
            "Manage user screens",
            "Connect computer monitors"
        ],
        answer: 1
    },
    {
        question: "What is a distributed system?",
        options: [
            "One computer doing every task",
            "Multiple connected computers working together",
            "A single database table",
            "A programming language"
        ],
        answer: 1
    },
    {
        question: "In a client-server system, who usually requests a service?",
        options: ["Client", "Server", "Database", "Router"],
        answer: 0
    },
    {
        question: "What does a server do in a client-server architecture?",
        options: [
            "Only displays the user's screen",
            "Provides services or resources to clients",
            "Deletes all client requests",
            "Replaces the internet"
        ],
        answer: 1
    },
    {
        question: "Which architecture allows peers to act as both clients and servers?",
        options: ["Layered", "Peer-to-Peer", "Single-tier", "Presentation"],
        answer: 1
    },
    {
        question: "Which HTTP method is commonly used to retrieve data from a REST API?",
        options: ["POST", "DELETE", "GET", "PUT"],
        answer: 2
    },
    {
        question: "Which format is commonly used to exchange data in REST APIs?",
        options: ["JSON", "MP3", "PNG", "EXE"],
        answer: 0
    },
    {
        question: "What is one advantage of layered architecture?",
        options: [
            "No need for maintenance",
            "Separation of responsibilities",
            "No communication between components",
            "Only one layer is allowed"
        ],
        answer: 1
    }
];

const questionsArea = document.getElementById("quizQuestions");
const message = document.getElementById("quizMessage");
const submitButton = document.getElementById("submitQuiz");

function displayQuestions() {
    questionsArea.innerHTML = questions.map((q, index) => `
        <div class="quiz-question">
            <h3>${index + 1}. ${q.question}</h3>
            ${q.options.map((option, optionIndex) => `
                <label class="quiz-option">
                    <input type="radio" name="question${index}" value="${optionIndex}">
                    ${option}
                </label>
            `).join("")}
        </div>
    `).join("");
}

async function submitQuiz() {
    const name = document.getElementById("studentName").value.trim();

    if (!name) {
        message.textContent = "Please enter your name first.";
        return;
    }

    let score = 0;
    let unanswered = 0;

    questions.forEach((q, index) => {
        const selected = document.querySelector(
            `input[name="question${index}"]:checked`
        );

        if (!selected) {
            unanswered++;
        } else if (Number(selected.value) === q.answer) {
            score++;
        }
    });

    if (unanswered > 0) {
        message.textContent = `Please answer all questions. ${unanswered} question(s) are unanswered.`;
        return;
    }

    submitButton.disabled = true;
    message.textContent = "Submitting your result...";

    try {
        const response = await fetch("/api/quiz/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: name,
                score: score,
                total: questions.length
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not save your result.");
        }

        message.textContent = `Your score: ${score}/${questions.length}. ${data.message || "Result saved successfully!"}`;
        loadResults();
    } catch (error) {
        message.textContent = "Error: " + error.message;
    } finally {
        submitButton.disabled = false;
    }
}

async function loadResults() {
    const area = document.getElementById("resultsArea");
    area.textContent = "Loading results...";

    try {
        const response = await fetch("/api/quiz/results");
        const data = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load results.");
        }

        const results = Array.isArray(data) ? data : (data.results || []);

        if (results.length === 0) {
            area.textContent = "No quiz results yet.";
            return;
        }

        const table = document.createElement("table");
        table.innerHTML = `
            <thead>
                <tr><th>Name</th><th>Score</th><th>Total</th></tr>
            </thead>
            <tbody></tbody>
        `;

        const tbody = table.querySelector("tbody");

        results.forEach(result => {
            const tr = document.createElement("tr");
            [result.name, result.score, result.total].forEach(value => {
                const td = document.createElement("td");
                td.textContent = value ?? "";
                tr.appendChild(td);
            });
            tbody.appendChild(tr);
        });

        area.replaceChildren(table);
    } catch (error) {
        area.textContent = error.message;
    }
}

submitButton.addEventListener("click", submitQuiz);
document.getElementById("refreshResults").addEventListener("click", loadResults);

displayQuestions();
loadResults();
