const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/menu', AUTHENTICATE, async (req, res) => {
    try {
      const all_menus = await query.get_accessible_menu_list(req.query.user_id);
      const main_menus = all_menus.rows.filter(
        ({ type }) => type === 'MENU_L1'
      );
      const buttons = all_menus.rows.filter(({ type }) => type === 'BUTTON');
      const merged_menu = await Promise.all(
        main_menus.map(async main_menu => {
          const submenus = await query.get_submenus_for_company(
            main_menu.feature_id
          );
          return {
            ...main_menu,
            submenus: await Promise.all(
              submenus.rows.map(async submenu => {
                const submenus = await query.get_submenus_for_company(
                  submenu.id
                );
                return {
                  ...submenu,
                  submenus: submenus.rows,
                };
              })
            ),
          };
        })
      );
      return res.status(200).send({
        buttons,
        list: merged_menu,
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
