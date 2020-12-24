const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/menu', AUTHENTICATE, async (req, res) => {
    try {
      const all_menus = await query.get_accessible_menu_list(req.query.user_id);
      const get_menu_by_level = menu_type =>
        all_menus.rows.filter(({ type }) => type === menu_type);
      const level_1_menus = get_menu_by_level('MENU_L1');
      const level_2_menus = get_menu_by_level('MENU_L2');
      const level_3_menus = get_menu_by_level('MENU_L3');
      const buttons = all_menus.rows.filter(({ type }) => type === 'BUTTON');
      return res.status(200).send({
        buttons,
        level_1_menus,
        level_2_menus,
        level_3_menus,
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
