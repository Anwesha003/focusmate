from flask import Flask, render_template, request, jsonify
import sqlite3
from datetime import date

app = Flask(__name__)

# Initialize database
def init_db():
    conn = sqlite3.connect('focus.db')
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS user (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    points INTEGER DEFAULT 0,
                    mood TEXT DEFAULT 'neutral',
                    streak INTEGER DEFAULT 0,
                    last_active TEXT
                )''')
    c.execute('INSERT OR IGNORE INTO user (id, points, mood, streak) VALUES (1, 0, "neutral", 0)')
    conn.commit()
    conn.close()

@app.route('/')
def index():
    conn = sqlite3.connect('focus.db')
    c = conn.cursor()
    c.execute("SELECT points, mood, streak FROM user WHERE id=1")
    points, mood, streak = c.fetchone()
    conn.close()
    return render_template('index.html', points=points, mood=mood, streak=streak)

@app.route('/update', methods=['POST'])
def update_points():
    data = request.get_json()
    action = data.get('action')

    conn = sqlite3.connect('focus.db')
    c = conn.cursor()

    c.execute("SELECT points, mood, streak, last_active FROM user WHERE id=1")
    points, mood, streak, last_active = c.fetchone()

    today = str(date.today())

    # Streak logic
    if last_active != today:
        streak += 1
        c.execute("UPDATE user SET last_active=? WHERE id=1", (today,))

    # Action logic
    if action == 'focus_done':
        points += 10
    elif action == 'feed' and points >= 5:
        points -= 5
        mood = 'happy'
    elif action == 'reset':
        points, mood, streak = 0, 'neutral', 0
        c.execute("UPDATE user SET last_active=NULL WHERE id=1")

    c.execute("UPDATE user SET points=?, mood=?, streak=? WHERE id=1", (points, mood, streak))
    conn.commit()
    conn.close()

    return jsonify({'points': points, 'mood': mood, 'streak': streak})

if __name__ == '__main__':
    init_db()
    app.run(debug=True)
