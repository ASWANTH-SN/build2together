import sqlite3

# connect to database
conn = sqlite3.connect("livelihood.db")
cursor = conn.cursor()

print("Connected to database...")

# delete all worker records
cursor.execute("DELETE FROM workers")

# delete all income records
cursor.execute("DELETE FROM income")

# save changes
conn.commit()

print("All workers and income records deleted!")

# close connection
conn.close()
