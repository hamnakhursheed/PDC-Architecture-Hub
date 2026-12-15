
from flask import Flask, render_template, request, jsonify
import sqlite3

app = Flask(__name__)
DATABASE = "database.db"


def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def initialize_database():
    conn = get_db()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS simulations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            architecture TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS quiz_results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_name TEXT NOT NULL,
            score INTEGER NOT NULL,
            total INTEGER NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.commit()
    conn.close()


LAYERS = [
    {
        "name": "Presentation Layer",
        "number": 1,
        "description": "This layer provides the user interface. It accepts user input and displays results.",
        "example": "Login page, dashboard, buttons and forms."
    },
    {
        "name": "Business Logic Layer",
        "number": 2,
        "description": "This layer processes requests and applies application rules.",
        "example": "Login validation, calculations and business rules."
    },
    {
        "name": "Data Access Layer",
        "number": 3,
        "description": "This layer communicates with the database and manages data operations.",
        "example": "SQL queries, insert, update and retrieval."
    },
    {
        "name": "Database Layer",
        "number": 4,
        "description": "This layer stores and manages application data.",
        "example": "Users, orders and application records."
    }
]

NODES = [
    {
        "name": "Client Node",
        "description": "Sends requests and receives responses from the system.",
        "example": "Web browser or mobile application."
    },
    {
        "name": "Application Server",
        "description": "Processes client requests and executes application logic.",
        "example": "Flask or Node.js server."
    },
    {
        "name": "Database Server",
        "description": "Stores and retrieves shared application data.",
        "example": "MySQL, PostgreSQL or SQLite."
    },
    {
        "name": "Remote Node",
        "description": "Another computer connected through a network.",
        "example": "A remote service or another peer."
    }
]


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/layered")
def layered():
    return render_template("layered.html")


@app.route("/distributed")
def distributed():
    return render_template("distributed.html")


@app.route("/lab")
def lab():
    return render_template("lab.html")


@app.route("/quiz")
def quiz():
    return render_template("quiz.html")


@app.route("/api/layers", methods=["GET"])
def get_layers():
    return jsonify(LAYERS)


@app.route("/api/distributed-nodes", methods=["GET"])
def get_nodes():
    return jsonify(NODES)


@app.route("/api/simulate", methods=["POST"])
def create_simulation():
    data = request.get_json(silent=True) or {}

    architecture = data.get("architecture")
    title = data.get("title", "").strip()
    description = data.get("description", "").strip()

    if architecture not in [
        "Layered Architecture",
        "Distributed System Organization"
    ]:
        return jsonify({"error": "Invalid architecture"}), 400

    if not title:
        return jsonify({"error": "Title is required"}), 400

    conn = get_db()
    cursor = conn.execute(
        """INSERT INTO simulations
        (architecture, title, description)
        VALUES (?, ?, ?)""",
        (architecture, title, description)
    )
    conn.commit()
    simulation_id = cursor.lastrowid
    conn.close()

    return jsonify({
        "message": "Simulation saved successfully",
        "id": simulation_id
    }), 201


@app.route("/api/simulations", methods=["GET"])
def get_simulations():
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM simulations ORDER BY id DESC"
    ).fetchall()
    conn.close()

    return jsonify([dict(row) for row in rows])


@app.route("/api/simulation/<int:simulation_id>", methods=["DELETE"])
def delete_simulation(simulation_id):
    conn = get_db()
    cursor = conn.execute(
        "DELETE FROM simulations WHERE id = ?",
        (simulation_id,)
    )
    conn.commit()
    conn.close()

    if cursor.rowcount == 0:
        return jsonify({"error": "Simulation not found"}), 404

    return jsonify({"message": "Simulation deleted"})



@app.route("/api/quiz/submit", methods=["POST"])
def submit_quiz():
    data = request.get_json(silent=True) or {}

    name = data.get("name", "").strip()
    score = data.get("score")
    total = data.get("total")

    if not name or not isinstance(score, int) or isinstance(score, bool) or not isinstance(total, int) or isinstance(total, bool):
        return jsonify({"error": "Invalid quiz data"}), 400

    if total <= 0 or score < 0 or score > total:
        return jsonify({"error": "Invalid score"}), 400

    conn = get_db()
    cursor = conn.execute(
        """INSERT INTO quiz_results
        (student_name, score, total)
        VALUES (?, ?, ?)""",
        (name, score, total)
    )
    conn.commit()
    result_id = cursor.lastrowid
    conn.close()

    return jsonify({
        "message": "Quiz result saved",
        "id": result_id
    }), 201



@app.route("/api/quiz/results", methods=["GET"])
def quiz_results():
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM quiz_results ORDER BY id DESC"
    ).fetchall()
    conn.close()

    return jsonify([dict(row) for row in rows])


@app.route("/api/quiz/update/<int:result_id>", methods=["PUT"])
def update_quiz(result_id):
    data = request.get_json(silent=True) or {}
    name = data.get("student_name", "").strip()
    score = data.get("score")
    total = data.get("total")

    if not name or not isinstance(score, int) or not isinstance(total, int):
        return jsonify({"error": "Invalid data"}), 400

    if total <= 0 or score < 0 or score > total:
        return jsonify({"error": "Invalid score"}), 400

    conn = get_db()
    cursor = conn.execute(
        """UPDATE quiz_results
        SET student_name = ?, score = ?, total = ?
        WHERE id = ?""",
        (name, score, total, result_id)
    )
    conn.commit()
    conn.close()

    if cursor.rowcount == 0:
        return jsonify({"error": "Result not found"}), 404

    return jsonify({"message": "Result updated successfully"})


@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Resource not found"}), 404


@app.errorhandler(500)
def server_error(error):
    return jsonify({"error": "Internal server error"}), 500


initialize_database()

if __name__ == "__main__":
    app.run(debug=True)
