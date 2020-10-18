module.exports = ({ start_date, end_date, type }) => {
  const addDays = date => {
    const result = new Date(date);
    result.setDate(result.getDate() + 1);
    return result;
  };

  const dateRange = (start, end, range = []) => {
    if (start > end) return range;
    const next = addDays(start);
    return dateRange(next, end, [...range, start]);
  };

  const range = dateRange(new Date(start_date), new Date(end_date));

  if (type === 'count') {
    return range.map(date => ({
      date_string: date.toISOString().slice(0, 10),
      count: '0',
    }));
  } else {
    return range.map(date => ({
      date_string: date.toISOString().slice(0, 10),
      total_task: '0',
      answered_task: '0',
    }));
  }
};
