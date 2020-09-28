export const getLocalTime = date => {
  const utcDate = new Date(date);
  const newDate = new Date(
    utcDate.getTime() + utcDate.getTimezoneOffset() * 60 * 1000
  );
  const offset = utcDate.getTimezoneOffset() / 60;
  const hours = utcDate.getHours();

  newDate.setHours(hours - offset);

  return newDate.toLocaleString();
};
