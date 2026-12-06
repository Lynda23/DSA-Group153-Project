
export class WaitlistQueue {
  constructor() {
    this.head = null;
    this.tail = null;
    this.length = 0;
  }
s
  enqueue(attendee) {
    if (!attendee || typeof attendee.id !== 'string' || !attendee.id.trim()) {
      throw new TypeError('Attendee must have a valid ID.');
    }

    const node = { attendee, next: null };

    if (this.tail) {
      this.tail.next = node;
    } else {
      this.head = node;
    }

    this.tail = node;
    return ++this.length;
  }

  dequeue() {
    if (!this.head) return null;

    const attendee = this.head.attendee;
    this.head = this.head.next;
    this.length--;

    if (!this.head) {
      this.tail = null;
    }

    return attendee;
  }

  peek() {
    return this.head?.attendee ?? null;
  }

  isEmpty() {
    return this.length === 0;
  }

  size() {
    return this.length;
  }

  getAll() {
    const attendees = [];
    let current = this.head;

    while (current) {
      attendees.push(current.attendee);
      current = current.next;
    }

    return attendees;
  }
}
