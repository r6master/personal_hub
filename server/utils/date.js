// PARAMETER로 주어진 start_data과 end_date 사이의 모든 날짜들을 계산후 리턴해주는 로직
const moment = require('moment');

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

const getDateRange = ({ start_date, end_date }) => {
  const range = dateRange(new Date(start_date), new Date(end_date));

  return range.map(date => ({
    date_string: moment(date).format('YYYY-MM-DD'),
  }));
};

const getFirstLastDayMonth = (year, month) => {
  const firstDay = new Date(year, month-1, 1);
  const lastDay = new Date(year, month, 0);

  return { firstDay, lastDay }
}


module.exports = {
  dateRange,
  getFirstLastDayMonth
}