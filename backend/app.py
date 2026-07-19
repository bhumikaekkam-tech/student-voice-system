from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from datetime import datetime

app = Flask(__name__)
CORS(app)   # ✅ fixes CORS

# ---------------- DATABASE ----------------

def get_db():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="bhumi@14",   # 👉 your password
        database="student_voice_assistant"
    )

# ---------------- REGISTER ----------------

@app.route('/register', methods=['POST'])
def register():
    data = request.json

    name = data.get('name')
    email = data.get('email')
    password = data.get('password')

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute(
        "INSERT INTO users (name, email, password) VALUES (%s,%s,%s)",
        (name, email, password)
    )

    conn.commit()
    return jsonify({"message": "Registered Successfully"})

# ---------------- LOGIN ----------------

@app.route('/login', methods=['POST'])
def login():
    data = request.json

    email = data.get('email')
    password = data.get('password')

    conn = get_db()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT * FROM users WHERE email=%s", (email,))
    user = cursor.fetchone()

    if user and user['password'] == password:
        return jsonify({"message": "Login success"})
    else:
        return jsonify({"message": "Invalid credentials"})

# ---------------- SUBJECTS ----------------

@app.route('/add_subject', methods=['POST'])
def add_subject():
    data = request.json
    subject = data.get('subject')

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("INSERT INTO subjects (subject_name) VALUES (%s)", (subject,))
    conn.commit()

    return jsonify({"message": "Subject added"})


@app.route('/get_subjects')
def get_subjects():
    conn = get_db()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT subject_id AS id, subject_name FROM subjects")

    data = cursor.fetchall()

    return jsonify(data)


@app.route('/delete_subject/<int:id>', methods=['DELETE'])
def delete_subject(id):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM subjects WHERE subject_id=%s", (id,))

    conn.commit()

    return jsonify({"message": "Deleted"})

# ---------------- REMINDERS ----------------

@app.route('/add_reminder', methods=['POST'])
def add_reminder():
    data = request.json

    text = data.get('text')
    date_time = data.get('date_time')

    # clean voice text
    if text.lower().startswith("add reminder"):
        text = text.replace("add reminder", "").strip()

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute(
        "INSERT INTO reminders (reminder_text, date_time) VALUES (%s, %s)",
        (text, date_time)
    )

    conn.commit()
    return jsonify({"message": "Reminder added"})


@app.route('/get_reminders')
def get_reminders():
    conn = get_db()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT reminder_id AS id, reminder_text, date_time FROM reminders")

    data = cursor.fetchall()

    return jsonify(data)


@app.route('/delete_reminder/<int:id>', methods=['DELETE'])
def delete_reminder(id):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM reminders WHERE reminder_id=%s", (id,))

    conn.commit()

    return jsonify({"message": "Deleted"})

# ---------------- STUDY PLAN ----------------

@app.route('/add_plan', methods=['POST'])
def add_plan():
    data = request.json

    subject = data.get('subject')
    date = data.get('date')

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute(
        "INSERT INTO study_plan (subject, exam_date) VALUES (%s,%s)",
        (subject, date)
    )

    conn.commit()
    return jsonify({"message": "Plan added"})


@app.route('/get_plan')
def get_plan():
    conn = get_db()
    cursor = conn.cursor(dictionary=True)

    # ✅ AUTO DELETE OLD EXAMS
    cursor.execute("DELETE FROM study_plan WHERE exam_date < CURDATE()")
    conn.commit()

    cursor.execute("SELECT plan_id AS id, subject, exam_date FROM study_plan")

    data = cursor.fetchall()

    return jsonify(data)


@app.route('/delete_plan/<int:id>', methods=['DELETE'])
def delete_plan(id):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM study_plan WHERE plan_id=%s", (id,))

    conn.commit()

    return jsonify({"message": "Deleted"})

# ---------------- TIMETABLE ----------------

@app.route('/generate_timetable')
def generate_timetable():
    conn = get_db()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT subject_name FROM subjects")
    subjects = cursor.fetchall()

    time_slots = [
        "9:00 AM - 11:00 AM",
        "11:30 AM - 1:30 PM",
        "2:30 PM - 4:30 PM",
        "6:00 PM - 8:00 PM"
    ]

    days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

    timetable = []
    i = 0

    for subject in subjects:
        timetable.append({
            "subject": subject['subject_name'],
            "schedule": f"{days[i % len(days)]} | {time_slots[i % len(time_slots)]}"
        })
        i += 1

    return jsonify(timetable)

# ---------------- AI COMMAND ----------------

@app.route('/ai_command', methods=['POST'])
def ai_command():
    data = request.json
    command = data.get("command").lower()

    # navigation
    if "dashboard" in command:
        return jsonify({"action": "dashboard"})
    if "subjects" in command:
        return jsonify({"action": "subjects"})
    if "reminder" in command:
        return jsonify({"action": "reminders"})
    if "plan" in command:
        return jsonify({"action": "studyplan"})
    if "timetable" in command:
        return jsonify({"action": "timetable"})

    # add reminder via AI
    if "add reminder" in command:
        text = command.replace("add reminder", "").strip()
        now = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

        conn = get_db()
        cursor = conn.cursor()

        cursor.execute(
            "INSERT INTO reminders (reminder_text, date_time) VALUES (%s,%s)",
            (text, now)
        )
        conn.commit()

        return jsonify({"reply": f"Reminder added: {text}"})

    return jsonify({"reply": "Command not recognized"})

# ---------------- RUN ----------------

if __name__ == '__main__':
    app.run(debug=True)
