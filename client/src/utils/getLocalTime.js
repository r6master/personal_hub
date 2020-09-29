export const getLocalTime = date => {
  let timestamp;

  if (typeof date === 'string') {
    timestamp = Date.parse(date);
  } else {
    timestamp = date;
  }

  const oneDay = 24 * 60 * 60 * 1000;
  const today = new Date();
  const diffDays = Math.round(Math.abs((today - timestamp) / oneDay));

  if (diffDays === 0) {
    return 'Today';
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays === 7) {
    return 'Last Week';
  } else if (diffDays < 7) {
    return `${diffDays} days ago`;
  }

  const utcDate = new Date(timestamp);
  const newDate = new Date(
    utcDate.getTime() + utcDate.getTimezoneOffset() * 60 * 1000
  );
  const offset = utcDate.getTimezoneOffset() / 60;
  const hours = utcDate.getHours();

  newDate.setHours(hours - offset);

  return newDate.toLocaleString();
};
