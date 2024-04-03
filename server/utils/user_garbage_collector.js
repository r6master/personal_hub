const query = require("../query");
const logger = require("../utils/logger")("user_garbage_collector.js");
const state = require("../gateway/socket/space_state");

const LOOKUP_INTERVAL = 1000 * 60 * 5; //as minute

module.exports = () => {
    setInterval(async () => {
        try {
            logger.info("finding zombie user");

            const users = await query.get_zombie_space_user();
            await Promise.all(
                users.rows.map((element) => {
                    logger.info(
                        `zombie user(${element.user_id}) exited from space (${element.space_id})`
                    );
                    state.setUserState(
                        "REMOVE",
                        element.space_id,
                        element.user_id
                    );
                })
            );
        } catch (error) {
            logger.error(error.message);
        }
    }, LOOKUP_INTERVAL);
};
