module.exports = ({ start_date, end_date, type }) => {
  const addDays = (date, days = 1) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  };

  const dateRange = (start, end, range = []) => {
    if (start > end) return range;
    const next = addDays(start, 1);
    return dateRange(next, end, [...range, start]);
  };

  const range = dateRange(new Date(start_date), new Date(end_date));

  return range.map(date => ({
    date_string: date.toISOString().slice(0, 10),
    [type]: '0',
  }));
};
