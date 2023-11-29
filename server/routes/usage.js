const query = require("../query");
const { getFirstLastDayMonth } = require("../utils/date");
const { AUTHENTICATE } = require("../services/authentication");
const logger = require("../utils/logger")('usage.js');

module.exports = (app) => {
    app.get("/api/company_usage", AUTHENTICATE, async (req, res) => {
        try {
            const { company_id, year, month } = req.query;
            // create utc time based on certain year and month
            const { firstDay, lastDay } = getFirstLastDayMonth(year, month);

            //1. storage: as MB
            const storage = await query.get_storage_usage_by_company(
                company_id
            );
            //2. streaming
            const streaming = await query.get_streaming_usage_by_company(
                company_id,
                firstDay,
                lastDay
            );
            //3. guide
            const content = await query.get_content_usage_by_company(
                company_id
            );
            //4. user
            const user = await query.get_user_usage_by_company(company_id);

            //5. space total_count
            const total_count = await query.get_space_count_by_company(
                company_id,
                firstDay,
                lastDay
            );

            const total_users_count =
                await query.get_active_user_count_by_company(
                    company_id,
                    firstDay,
                    lastDay
                );

            //4. space time sum, avg
            const space_time = await query.get_space_time_sum_avg_by_company(
                company_id,
                firstDay,
                lastDay
            );

            //5. space daily total
            const space_daily_total =
                await query.get_space_daily_total_by_company_id(
                    company_id,
                    firstDay,
                    lastDay
                );

            const space_users_daily_total =
                await query.get_space_users_daily_total_by_company_id(
                    company_id,
                    firstDay,
                    lastDay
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
                        total_users_count:
                            total_users_count.rows[0].count ?? null,
                        sum: space_time.rows[0]?.sum ?? null,
                        avg: space_time.rows[0]?.avg ?? null,
                        daily_total: space_daily_total.rows ?? null,
                        daily_users_total: space_users_daily_total.rows ?? null,
                    },
                },
                message: null,
            });
        } catch (error) {
            logger.error(error.message);
            return res
                .status(200)
                .send({ is_success: false, message: error.message });
        }
    });

    app.get("/api/personal_usage", AUTHENTICATE, async (req, res) => {
        try {
            const { user_id, year, month } = req.query;
            // create utc time based on certain year and month
            const { firstDay, lastDay } = getFirstLastDayMonth(year, month);

            //1. storage: as MB
            const storage = await query.get_storage_usage_by_user(user_id);
            //2. streaming
            const streaming = await query.get_streaming_usage_by_user(user_id, firstDay, lastDay);
            //3. content
            const content = await query.get_content_usage_by_user(user_id);
            //4. space total_count
            const total_count = await query.get_space_count_by_user(
                user_id,
                firstDay,
                lastDay
            );
            //4. space time sum, avg
            const space_time = await query.get_space_time_sum_avg_by_user(
                user_id,
                firstDay,
                lastDay
            );

            //5. space daily total
            const space_daily_total = await query.get_space_daily_total_by_user(
                user_id,
                firstDay,
                lastDay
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
        } catch (error) {
            logger.error(error.message);
            return res
                .status(200)
                .send({ is_success: false, message: error.message });
        }
    });
};
