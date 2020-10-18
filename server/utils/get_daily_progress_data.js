const query = require('../query');
const get_date_range = require('./get_date_range');

module.exports = async ({
  company_id,
  tw_start_date,
  tw_end_date,
  lw_start_date,
  lw_end_date,
}) => {
  // Get thisWeekData & lastWeekData from the db based on data type
  const thisWeekData = await query.get_daily_progress(
    company_id,
    tw_start_date,
    tw_end_date
  );
  const lastWeekData = await query.get_daily_progress(
    company_id,
    lw_start_date,
    lw_end_date
  );

  // Get an array of objects of all dates in between the provided start_date and end_date
  const thisWeekRange = get_date_range({
    start_date: new Date(tw_start_date),
    end_date: new Date(tw_end_date),
    type: 'answered_task',
  });
  const lastWeekRange = get_date_range({
    start_date: new Date(lw_start_date),
    end_date: new Date(lw_end_date),
    type: 'answered_task',
  });

  // Merge thisWeekRange & thisWeekData.rows array by date_string
  const thisWeekResult = thisWeekRange.map((x, i) => {
    const duplicate_date = thisWeekData.rows.find(
      y => y.date_string === x.date_string
    );
    return {
      tw_date_string: x.date_string,
      tw_answered_task: duplicate_date
        ? Math.floor(
            (duplicate_date.answered_task / duplicate_date.total_task) * 100
          )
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
      lw_answered_task: duplicate_date
        ? Math.floor(
            (duplicate_date.answered_task / duplicate_date.total_task) * 100
          )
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
