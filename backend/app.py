from flask import Flask, request, jsonify
from flask_cors import CORS
from schemes_data import schemes

import sqlite3

app = Flask(__name__)
CORS(app)


# ---------- DATABASE CONNECTION ----------
def connect_db():
    return sqlite3.connect("livelihood.db")


# ==========================================================
# 1. REGISTER WORKER
# ==========================================================
@app.route("/register", methods=["POST"])
def register_worker():

    data = request.json

    name = data["name"]
    age = data["age"]
    skill = data["skill"]
    location = data["location"]
    phone = data["phone"]

    conn = connect_db()
    cursor = conn.cursor()

    try:
        cursor.execute("""
        INSERT INTO workers(name, age, skill, location, phone)
        VALUES(?,?,?,?,?)
        """, (name, age, skill, location, phone))

        conn.commit()
        conn.close()

        return jsonify({"status": "success", "message": "Worker Registered"})

    except:
        return jsonify({"status": "fail", "message": "Worker already exists"})


# ==========================================================
# 2. LOGIN
# ==========================================================
@app.route("/login", methods=["POST"])
def login():

    data = request.json
    phone = data["phone"]

    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM workers WHERE phone=?", (phone,))
    worker = cursor.fetchone()

    conn.close()

    if worker:
        return jsonify({"status": "success"})
    else:
        return jsonify({"status": "fail"})


# ==========================================================
# 3. ADD INCOME
# ==========================================================
@app.route("/add_income", methods=["POST"])
def add_income():

    data = request.json

    phone = data["phone"]
    amount = data["amount"]
    date = data["date"]

    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO income(worker_phone, amount, date)
    VALUES(?,?,?)
    """, (phone, amount, date))

    conn.commit()
    conn.close()

    return jsonify({"status": "success", "message": "Income Added"})


# ==========================================================
# 4. LIVELIHOOD SCORE (AI ENGINE)
# ==========================================================
@app.route("/livelihood_score/<phone>", methods=["GET"])
def livelihood_score(phone):

    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("SELECT amount FROM income WHERE worker_phone=?", (phone,))
    incomes = cursor.fetchall()

    conn.close()

    # If no income history
    if len(incomes) == 0:
        return jsonify({
            "score": "High Vulnerability",
            "recommendation": "Eligible for MGNREGA and Free Ration Scheme"
        })

    # Convert list of tuples to numbers
    values = [i[0] for i in incomes]
    avg_income = sum(values) / len(values)

    # ---------- AI RULE-BASED CLASSIFICATION ----------
    if avg_income < 400:
        score = "High Vulnerability"
        scheme = "Free Ration + Housing Scheme"

    elif avg_income < 700:
        score = "Medium Vulnerability"
        scheme = "PM SVANidhi Loan"

    else:
        score = "Low Vulnerability"
        scheme = "Mudra Loan / Small Business Support"

    return jsonify({
        "score": score,
        "average_income": avg_income,
        "recommendation": scheme
    })
# -------- AI SCHEME RECOMMENDER --------
@app.route("/recommend_scheme", methods=["POST"])
def recommend_scheme():

    data = request.json

    income = int(data["income"])
    employment = data["employment"]
    location = data["location"]

    recommendations = []

    for s in schemes:

        score = 0

        # income matching
        if income <= s["income_max"]:
            score += 50

        # employment matching
        if s["employment"] == employment or s["employment"] == "any":
            score += 25

        # location matching
        if s["location"] == location or s["location"] == "any":
            score += 25

        if score >= 50:
            recommendations.append({
                "name": s["name"],
                "benefit": s["benefit"],
                "link": s["link"],
                "score": score
            })

    return jsonify(recommendations)



# ---------- RUN SERVER ----------
if __name__ == "__main__":
    app.run(debug=True)
