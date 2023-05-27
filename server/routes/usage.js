const query = require('../query');
const { getFirstLastDayMonth } = require('../utils/date');
const { AUTHENTICATE } = require('../services/authentication');

module.exports = (app) => {
  app.get('/api/company_usage', AUTHENTICATE, async (req, res) => {
    try {
      const company_id = req.query.company_id;
      const startDate = req.query.startDate;
      const lastDate = req.query.lastDate;

      //1. storage
      const storage = await query.get_storage_usage_by_company(company_id);
      //2. streaming
      const streaming = await query.get_streaming_usage_by_company(
        company_id,
        startDate,
        lastDate
      );
      //3. guide
      const content = await query.get_content_usage_by_company(company_id);
      //4. user
      const user = await query.get_user_usage_by_company(company_id);

      //4. space total_count
      const total_count = await query.get_space_count_by_company(
        company_id,
        startDate,
        lastDate
      );

      const total_users_count = await query.get_space_user_count_by_company(
        company_id,
        startDate,
        lastDate
      );
      
      const day_users_count_avg = await query.get_space_day_user_count_avg_by_company(
        company_id,
        startDate,
        lastDate
      );

      //4. space time sum, avg
      const space_time = await query.get_space_time_sum_svg_by_company(
        company_id,
        startDate,
        lastDate
      );

      // //5. space daily total
      const space_daily_total = await query.get_space_daily_total_by_company_id(
        company_id,
        startDate,
        lastDate
      );

      const space_users_daily_total = await query.get_space_users_daily_total_by_company_id(
        company_id,
        startDate,
        lastDate
      );

      return res.status(200).send({
        is_success: true,
        result: {
          storage: storage.rows[0] ?? null,
          streaming: streaming.rows[0] ?? null,
          content: content.rows[0] ?? null,
          user: user.rows[0] ?? null,
          space: {
            total_count: total_count.rows[0].total_count ?? null,
            total_users_count : total_users_count.rows[0].count ?? null,
            day_users_count_avg : day_users_count_avg.rows[0].avg ?? null,
            sum: space_time.rows[0]?.sum ?? null,
            avg: space_time.rows[0]?.avg ?? null,
            daily_total: space_daily_total.rows ?? null,
            daily_users_total: space_users_daily_total.rows ?? null,
          },
        },
        message: null,
      });
    } catch (err) {
      return res.status(200).send({ is_success: false, message: err.message });
    }
  });

  app.get('/api/personal_usage', AUTHENTICATE, async (req, res) => {
    try {
      const user_id = req.query.user_id;
      const startDate = req.query.startDate;
      const lastDate = req.query.lastDate;
      //1. storage
      const storage = await query.get_storage_usage_by_user(user_id);
      //2. streaming
      const streaming = await query.get_streaming_usage_by_user(user_id);
      //3. content
      const content = await query.get_content_usage_by_user(user_id);
      //4. space total_count
      const total_count = await query.get_space_count_by_user(
        user_id,
        startDate,
        lastDate
      );
      //4. space time sum, avg
      const space_time = await query.get_space_time_sum_svg_by_user(
        user_id,
        startDate,
        lastDate
      );

      //5. space daily total
      const space_daily_total = await query.get_space_daily_total_by_user(
        user_id,
        startDate,
        lastDate
      );

      await Promise.all(
        space_daily_total.rows.map((element) => {
          element.count = parseInt(element.count);
          element.day = parseInt(element.day);
        })
      );

      return res.status(200).send({
        is_success: true,
        result: {
          storage: storage.rows[0] ?? null,
          streaming: streaming.rows[0] ?? null,
          content: content.rows[0] ?? null,
          space: {
            total_count: total_count.rows[0].total_count ?? null,
            sum: space_time.rows[0]?.sum ?? null,
            avg: space_time.rows[0]?.avg ?? null,
            daily_total: space_daily_total.rows ?? null,
          },
        },
        message: null,
      });
    } catch (err) {
      return res.status(200).send({ is_success: false, message: err.message });
    }
  });
};
