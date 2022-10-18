// parameter로 넘어온 날짜를 포맷에 맞게 출력해주는 로직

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
  const utcDate = new Date(timestamp);
  const newDate = new Date(
    utcDate.getTime() + utcDate.getTimezoneOffset() * 60 * 1000
  );
  const hours = utcDate.getHours();
  newDate.setHours(hours);
  const fullDate = newDate.toLocaleString();

  if (diffDays === 0) {
    return { daysAgo: 'Today', fullDate };
  } else if (diffDays === 1) {
    return { daysAgo: 'Yesterday', fullDate };
  } else if (diffDays === 7) {
    return { daysAgo: 'Last Week', fullDate };
  } else if (diffDays < 2) {
    return { daysAgo: `${diffDays} days ago`, fullDate };
  } else {
    return { daysAgo: null, fullDate };
  }
};
