
export function searchEvents(events, query) {
  if (!Array.isArray(events)) {
    throw new TypeError('Events must be provided as an array.');
  }
  if (typeof query !== 'string') {
    throw new TypeError('Search query must be a string.');
  }

  const searchTerm = query.trim().toLowerCase();

  if (!searchTerm) {
    return [...events];
  }

  return events.filter((event) => {
    const searchableText = [
      event.title,
      event.description,
      event.venue
    ].join(' ').toLowerCase();

    return searchableText.includes(searchTerm);
  });
}

export function compareEventsByDate(firstEvent, secondEvent) {
  return Date.parse(firstEvent.startsAt) - Date.parse(secondEvent.startsAt);
}

export function compareEventsByTitle(firstEvent, secondEvent) {
  return firstEvent.title.localeCompare(secondEvent.title);
}

export function sortEventsByDate(events, direction = 'asc') {
  if (!Array.isArray(events)) {
    throw new TypeError('Events must be provided as an array.');
  }

  if (!['asc', 'desc'].includes(direction)) {
    throw new TypeError('Direction must be either "asc" or "desc".');
  }

  const multiplier = direction === 'asc' ? 1 : -1;

  return [...events].sort(
    (firstEvent, secondEvent) =>
      multiplier * compareEventsByDate(firstEvent, secondEvent)
  );
}

export function sortEventsByTitle(events) {
  if (!Array.isArray(events)) {
    throw new TypeError('Events must be provided as an array.');
  }

  return [...events].sort(compareEventsByTitle);
}
