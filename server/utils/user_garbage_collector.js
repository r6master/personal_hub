const query = require("../query");
const state = require("../gateway/socket/space_state");
const logger = require("../utils/logger")("user_garbage_collector.js");

const LOOKUP_INTERVAL = 1000 * 60 * 5 //five minute

module.exports = () => {
  setInterval(async () => {
    try {
      logger.info('finding zombie user');
      
      const users = await query.get_zombie_space_user();
      await Promise.all(
        users.rows.map((element) => {
            const spaceID = element.space_id;
            const userID = element.user_id;
          logger.info(`zombie user(${userID}) exited from space (${spaceID})`);
          state.setUserState('REMOVE', spaceID, null, {userID});
        })
      );      
    } catch (error) {
      logger.error(error.message);
    }
    
  }, LOOKUP_INTERVAL);
};
