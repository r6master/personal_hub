// DAILY PROGRESS DATA 리턴하는 로직

const query = require('../query');
const get_date_range = require('./get_date_range');

module.exports = async ({
  company_id,
  creator_id,
  tw_start_date,
  tw_end_date,
  lw_start_date,
  lw_end_date,
}) => {
  // Get thisWeekData & lastWeekData from the db based on data type
  const thisWeekData = await query.get_daily_progress({
    company_id,
    from: `${tw_start_date} 00:00:00`,
    to: `${tw_end_date} 24:00:00`,
    creator_id,
  });
  const lastWeekData = await query.get_daily_progress({
    company_id,
    from: `${lw_start_date} 00:00:00`,
    to: `${lw_end_date} 24:00:00`,
    creator_id,
  });

  // Get an array of objects of all dates in between the provided start_date and end_date
  const thisWeekRange = get_date_range({
    start_date: tw_start_date,
    end_date: tw_end_date,
  });
  const lastWeekRange = get_date_range({
    start_date: lw_start_date,
    end_date: lw_end_date,
  });

  // Merge thisWeekRange & thisWeekData.rows array by date_string
  const thisWeekResult = thisWeekRange.map((x, i) => {
    const duplicate_date = thisWeekData.rows.find(
      y => y.date_string === x.date_string
    );
    return {
      tw_date_string: x.date_string,
      tw_total_task: duplicate_date ? parseInt(duplicate_date.total_task) : 0,
      tw_answered_task: duplicate_date
        ? parseInt(duplicate_date.answered_task)
        : 0,
      day_of_week: i + 1,
    };
  });
  const lastWeekResult = lastWeekRange.map((x, i) => {
    const duplicate_date = lastWeekData.rows.find(
      y => y.date_string === x.date_string
    );
    return {
      lw_date_string: x.date_string,
      lw_total_task: duplicate_date ? parseInt(duplicate_date.total_task) : 0,
      lw_answered_task: duplicate_date
        ? parseInt(duplicate_date.answered_task)
        : 0,
      day_of_week: i + 1,
    };
  });

  // Merge thisWeekResult & lastWeekResult array by days_of_week
  return thisWeekResult.map(x => ({
    ...x,
    ...lastWeekResult.find(y => y.day_of_week === x.day_of_week),
  }));
};
