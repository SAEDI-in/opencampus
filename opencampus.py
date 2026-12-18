"""OpenCampus • Keep a local campus event calendar with collision checks."""
import argparse
import sqlite3
from datetime import datetime, timedelta


def book(db, title, room, start, minutes):
    end = start + timedelta(minutes=minutes)
    if not title.strip() or not room.strip() or minutes <= 0:
        raise ValueError("Give a title, room and positive duration.")
    with db:
        db.execute("BEGIN IMMEDIATE")
        if db.execute("SELECT 1 FROM events WHERE room = ? AND start < ? AND finish > ?",
                      (room.strip(), end.isoformat(), start.isoformat())).fetchone():
            raise ValueError("This room is already booked at that time.")
        db.execute("INSERT INTO events VALUES (?, ?, ?, ?)",
                   (title.strip(), room.strip(), start.isoformat(), end.isoformat()))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--add", nargs=4, metavar=("TITLE", "ROOM", "YYYY-MM-DDTHH:MM", "MINUTES"))
    args = parser.parse_args()
    db = sqlite3.connect("campus.sqlite")
    db.execute("CREATE TABLE IF NOT EXISTS events(title TEXT, room TEXT COLLATE NOCASE, start TEXT, finish TEXT)")
    if args.add:
        title, room, when, duration = args.add
        try:
            book(db, title, room, datetime.strptime(when, "%Y-%m-%dT%H:%M"), int(duration))
        except (ValueError, OverflowError) as error:
            parser.error(str(error))
    for title, room, start, finish in db.execute("SELECT * FROM events ORDER BY start"):
        print(f"{start} to {finish}   {room}   {title}")

# MIT License
# 
# Copyright (c) 2026 SAEDI Labs contributors
# 
# Permission is hereby granted, free of charge, to any person obtaining a copy
# of this software and associated documentation files (the "Software"), to deal
# in the Software without restriction, including without limitation the rights
# to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
# copies of the Software, and to permit persons to whom the Software is
# furnished to do so, subject to the following conditions:
# 
# The above copyright notice and this permission notice shall be included in all
# copies or substantial portions of the Software.
# 
# THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
# IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
# FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
# AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
# LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
# OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
# SOFTWARE.
