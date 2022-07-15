const query = require("../query");

module.exports = (onlineUser) => {
  setInterval(async () => {
    const { banUser, exitUser } = require("./soket_server");
    const users = await query.get_zombie_space_user();
    await Promise.all(
      users.rows.map((element) => {
        banUser(element.space_id, element.user_id);
        exitUser(element.space_id, element.user_id);
      })
    );
  }, 10000);
};
