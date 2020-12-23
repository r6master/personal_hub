import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link, withRouter } from 'react-router-dom';
import { ReactSVG } from 'react-svg';
import { Avatar, Icon } from 'antd';
import { selectModule, openMenu, toggleDimmer } from '../../actions';
import NotificationIcon from './NotificationIcon';
import SubMenu from './SubMenu';
import styles from './Sidebar.module.css';

class Sidebar extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedMenu: null,
    };
    this.handleMenuSelect = this.handleMenuSelect.bind(this);
  }

  componentDidMount() {
    let selectedMenu;
    const { pathname } = this.props.location;
    if (pathname !== '/') {
      if (pathname.includes('/analytics/')) selectedMenu = 'Analytics';
      if (pathname.includes('/arc/')) selectedMenu = 'ARC';
      if (pathname.includes('/resource/')) selectedMenu = 'Asset';
      if (pathname.includes('/guide/')) selectedMenu = 'Guide';
      if (pathname.includes('/job/')) selectedMenu = 'Job';
      if (pathname.includes('/report/')) selectedMenu = 'Job';
      if (pathname.includes('/profile/')) selectedMenu = 'My';
      if (pathname.includes('/company/')) selectedMenu = 'Setting';
      if (pathname.includes('/group/')) selectedMenu = 'Setting';
      if (pathname.includes('/user/')) selectedMenu = 'Setting';
      this.setState({ selectedMenu });
      this.props.selectModule(selectedMenu);
    }
    this.handleUrlChange();
  }

  handleUrlChange() {
    this.props.history.listen(location => {
      let selectedMenu;
      const { pathname } = location;
      if (pathname.includes('/analytics/')) selectedMenu = 'Analytics';
      if (pathname.includes('/arc/')) selectedMenu = 'ARC';
      if (pathname.includes('/resource/')) selectedMenu = 'Asset';
      if (pathname.includes('/guide/')) selectedMenu = 'Guide';
      if (pathname.includes('/job/')) selectedMenu = 'Job';
      if (pathname.includes('/report/')) selectedMenu = 'Job';
      if (pathname.includes('/profile/')) selectedMenu = 'My';
      if (pathname.includes('/company/')) selectedMenu = 'Setting';
      if (pathname.includes('/group/')) selectedMenu = 'Setting';
      if (pathname.includes('/user/')) selectedMenu = 'Setting';
      this.setState({ selectedMenu });
      this.props.selectModule(selectedMenu);
    });
  }

  handleMenuSelect(module) {
    this.props.selectModule(module);
    this.setState({ selectedMenu: module });
  }

  renderMenu() {
    const filterMainMenus = arg =>
      arg.flatMap(feature =>
        this.props.main_menus.filter(
          ({ feature_name }) => feature_name === feature
        )
      );
    const topMenu = filterMainMenus(['ARC', 'Asset']);
    const middleMenu = filterMainMenus(['Guide', 'Job', 'Analytics']);
    const bottomMenu = filterMainMenus(['Setting', 'Notification', 'My']);
    console.log('TOP: ', topMenu);
    console.log('MID: ', middleMenu);
    console.log('BOT: ', bottomMenu);
    return (
      <div className={styles.BasicMenu}>
        {this.props.menu.is_fetching && (
          <div className={styles.MenuLoadingIconContainer}>
            <Icon className={styles.MenuLoadingIcon} type='loading' />
          </div>
        )}
        <div>
          {topMenu.map(({ feature_id, feature_name, icon_name, url }) => (
            <Link
              key={feature_id}
              title={feature_name}
              to={url}
              className={styles.SVGIconContainer}
              onClick={() => this.handleMenuSelect(feature_name)}
            >
              <ReactSVG
                className={`${styles.SVGIcon} ${
                  this.state.selectedMenu === feature_name
                    ? styles.ActiveSVGIcon
                    : ''
                }`}
                src={`/icon/${icon_name}`}
              />
            </Link>
          ))}
        </div>
        <div>
          {middleMenu.map(({ feature_id, feature_name, icon_name, url }) => (
            <Link
              key={feature_id}
              title={feature_name}
              to={url}
              className={styles.SVGIconContainer}
              onClick={() => this.handleMenuSelect(feature_name)}
            >
              <ReactSVG
                className={`${styles.SVGIcon} ${
                  this.state.selectedMenu === feature_name
                    ? styles.ActiveSVGIcon
                    : ''
                }`}
                src={`/icon/${icon_name}`}
              />
            </Link>
          ))}
        </div>
        <div>
          {bottomMenu.map(({ feature_id, feature_name, icon_name, url }) => {
            if (feature_name === 'Notification') {
              return (
                <div
                  key={feature_id}
                  className={styles.SVGIconContainer}
                  onClick={() => this.handleMenuSelect(feature_name)}
                >
                  <NotificationIcon />
                </div>
              );
            }

            if (feature_name === 'My') {
              return (
                <Link
                  key={feature_id}
                  to={url}
                  className={styles.SVGIconContainer}
                  onClick={() => this.handleMenuSelect(feature_name)}
                >
                  <div>
                    {this.props.current_user.data.profile_url ? (
                      <Avatar
                        className={styles.UserAvatarWithSrc}
                        src={`/${this.props.current_user.data.profile_url}`}
                        size={42}
                      />
                    ) : (
                      <Avatar className={styles.UserAvatar} size={42}>
                        {this.props.current_user.data.first_name.charAt(0)}
                        {this.props.current_user.data.last_name.charAt(0)}
                      </Avatar>
                    )}
                  </div>
                </Link>
              );
            }

            return (
              <Link
                key={feature_id}
                title={feature_name}
                to={url}
                className={styles.SVGIconContainer}
                onClick={() => this.handleMenuSelect(feature_name)}
              >
                <ReactSVG
                  className={`${styles.SVGIcon} ${
                    this.state.selectedMenu === feature_name
                      ? styles.ActiveSVGIcon
                      : ''
                  }`}
                  src={`/icon/${icon_name}`}
                />
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  render() {
    return (
      <div className={styles.SidebarContainer}>
        <div className={styles.Sidebar}>{this.renderMenu()}</div>
        <SubMenu />
      </div>
    );
  }
}

function mapStateToProps({
  menu,
  current_user,
  opened_menu,
  selected_module,
  notifications,
}) {
  return {
    current_user,
    notifications,
    opened_menu,
    selected_module,
    menu,
    main_menus: menu.data.filter(({ type }) => type === 'MENU_L1'),
  };
}

export default withRouter(
  connect(mapStateToProps, { selectModule, openMenu, toggleDimmer })(Sidebar)
);
