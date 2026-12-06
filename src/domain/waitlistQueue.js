export class WaitlistQueue {
  constructor() {
    this.items = [];
    this.front = 0;
  }

  enqueue(attendee) {
    if (!attendee || typeof attendee.id !== 'string' || !attendee.id.trim()) {
      throw new TypeError('Attendee must have a valid ID.');
    }

    this.items.push(attendee);
    return this.size();
  }

  dequeue() {
    if (this.isEmpty()) return null;

    const attendee = this.items[this.front];
    this.items[this.front] = undefined;
    this.front++;

    if (this.front >= 100 && this.front * 2 >= this.items.length) {
      this.items = this.items.slice(this.front);
      this.front = 0;
    }

    return attendee;
  }

  peek() {
    return this.isEmpty() ? null : this.items[this.front];
  }

  isEmpty() {
    return this.front >= this.items.length;
  }

  size() {
    return this.items.length - this.front;
  }

  getAll() {
    return this.items.slice(this.front);
  }
}