const query = require('../query');
const get_date_range = require('./get_date_range');

module.exports = async ({
  company_id,
  tw_start_date,
  tw_end_date,
  lw_start_date,
  lw_end_date,
  type,
}) => {
  let thisWeekData;
  let lastWeekData;

  // Get thisWeekData & lastWeekData from the db based on data type
  if (type === 'count') {
    thisWeekData = await query.get_daily_report(
      company_id,
      tw_start_date,
      tw_end_date
    );
    lastWeekData = await query.get_daily_report(
      company_id,
      lw_start_date,
      lw_end_date
    );
  } else {
    thisWeekData = await query.get_daily_progress(
      company_id,
      tw_start_date,
      tw_end_date
    );
    lastWeekData = await query.get_daily_progress(
      company_id,
      lw_start_date,
      lw_end_date
    );
  }

  // Get an array of objects of all dates in between the provided start_date and end_date
  const thisWeekRange = get_date_range({
    start_date: new Date(tw_start_date),
    end_date: new Date(tw_end_date),
    type,
  });
  const lastWeekRange = get_date_range({
    start_date: new Date(lw_start_date),
    end_date: new Date(lw_end_date),
    type,
  });

  // Merge thisWeekRange & thisWeekData.rows array
  const thisWeekResult = thisWeekRange.map((item, i) => ({
    tw_date_string: item.date_string,
    [`tw_${type}`]: thisWeekData.rows[i] ? thisWeekData.rows[i][type] : '0',
    day_of_week: i + 1,
  }));
  const lastWeekResult = lastWeekRange.map((item, i) => ({
    lw_date_string: item.date_string,
    [`lw_${type}`]: lastWeekData.rows[i] ? lastWeekData.rows[i][type] : '0',
    day_of_week: i + 1,
  }));

  // Merge thisWeekResult & lastWeekResult array
  return thisWeekResult.map((item, i) =>
    Object.assign({}, item, lastWeekResult[i])
  );
};
