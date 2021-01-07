import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link, withRouter } from 'react-router-dom';
import { Avatar, Drawer, Tooltip } from 'antd';
import { selectModule } from '../../actions';
import NotificationIcon from './NotificationIcon';
import NotificationList from './NotificationList';
import SubMenu from './SubMenu';
import styles from './Sidebar.module.css';
import SidebarItem from './SidebarItem';

class Sidebar extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isDrawerVisible: false,
      selectedMenu: null,
      selectedMenuId: null,
    };
    this.handleMenuSelect = this.handleMenuSelect.bind(this);
    this.toggleDrawer = this.toggleDrawer.bind(this);
  }

  componentDidMount() {
    this.handleUrlChange();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.location !== this.props.location) {
      this.handleUrlChange();
    }
  }

  handleUrlChange() {
    let selectedMenu;
    let selectedMenuId;
    const { pathname } = this.props.location;
    if (pathname.includes('/analytics/')) {
      selectedMenu = 'Analytics';
      selectedMenuId = 5000;
    }
    if (pathname.includes('/arc/')) {
      selectedMenu = 'ARC';
      selectedMenuId = 1000;
    }
    if (pathname.includes('/resource/')) {
      selectedMenu = 'Asset';
      selectedMenuId = 2000;
    }
    if (pathname.includes('/guide/')) {
      selectedMenu = 'Guide';
      selectedMenuId = 3000;
    }
    if (pathname.includes('/job/')) {
      selectedMenu = 'Job';
      selectedMenuId = 4000;
    }
    if (pathname.includes('/report/')) {
      selectedMenu = 'Job';
      selectedMenuId = 4000;
    }
    if (pathname.includes('/profile/')) {
      selectedMenu = 'Personal';
      selectedMenuId = 8000;
    }
    if (pathname.includes('/company/')) {
      selectedMenu = 'Setting';
      selectedMenuId = 6000;
    }
    if (pathname.includes('/group/')) {
      selectedMenu = 'Setting';
      selectedMenuId = 6000;
    }
    if (pathname.includes('/user/')) {
      selectedMenu = 'Setting';
      selectedMenuId = 6000;
    }
    this.setState({ selectedMenu, selectedMenuId });
    this.props.selectModule(selectedMenu, selectedMenuId);
  }

  handleMenuSelect(module, id) {
    this.props.selectModule(module, id);
    this.setState({ selectedMenu: module, selectedMenuId: id });
  }

  toggleDrawer() {
    this.setState(prevState => ({
      isDrawerVisible: !prevState.isDrawerVisible,
    }));
  }

  renderMenu() {
    const filterMainMenus = arg =>
      arg.flatMap(feature =>
        this.props.level1Menus.filter(
          ({ feature_name }) => feature_name === feature
        )
      );
    const topMenu = filterMainMenus(['ARC', 'Asset']);
    const middleMenu = filterMainMenus(['Guide', 'Job', 'Analytics']);
    const bottomMenu = filterMainMenus(['Setting', 'Notification', 'My']);
    return (
      <div className={styles.BasicMenu}>
        <div className={styles.TopMenuContainer}>
          {topMenu.map(({ feature_id, feature_name, icon_name, url }) => (
            <SidebarItem
              featureId={feature_id}
              featureName={feature_name}
              handleClick={this.handleMenuSelect}
              iconName={icon_name}
              key={feature_id}
              selectedMenu={this.state.selectedMenu}
              url={url}
            />
          ))}
        </div>
        <div>
          {middleMenu.map(({ feature_id, feature_name, icon_name }) => {
            const level2Menus = this.props.level2Menus.filter(
              ({ parent_feature_id }) => parent_feature_id === feature_id
            );
            return (
              <SidebarItem
                featureId={feature_id}
                featureName={feature_name}
                handleClick={this.handleMenuSelect}
                iconName={icon_name}
                key={feature_id}
                selectedMenu={this.state.selectedMenu}
                url={level2Menus[0]?.url}
              />
            );
          })}
        </div>
        <div className={styles.BottomMenuContainer}>
          {bottomMenu.map(({ feature_id, feature_name, icon_name }) => {
            const level2Menus = this.props.level2Menus.filter(
              ({ parent_feature_id }) => parent_feature_id === feature_id
            );
            const level3Menus = this.props.level3Menus.filter(
              ({ parent_feature_id }) =>
                parent_feature_id === level2Menus[0]?.feature_id
            );

            if (feature_name === 'Notification') {
              return (
                <div
                  key={feature_id}
                  className={styles.SVGIconContainer}
                  onClick={this.toggleDrawer}
                >
                  <NotificationIcon />
                </div>
              );
            }

            if (feature_name === 'My') {
              return (
                <Tooltip key={feature_id} title='Personal' placement='right'>
                  <Link
                    to={level2Menus[0]?.url}
                    className={styles.SVGIconContainer}
                    onClick={() =>
                      this.handleMenuSelect('Personal', feature_id)
                    }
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
                </Tooltip>
              );
            }

            return (
              <SidebarItem
                featureId={feature_id}
                featureName={feature_name}
                handleClick={this.handleMenuSelect}
                iconName={icon_name}
                key={feature_id}
                selectedMenu={this.state.selectedMenu}
                url={level3Menus[0]?.url}
              />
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
        <Drawer
          title='Notifications'
          width={360}
          placement='left'
          closable={true}
          onClose={this.toggleDrawer}
          visible={this.state.isDrawerVisible}
        >
          <NotificationList />
        </Drawer>
      </div>
    );
  }
}

function mapStateToProps({ current_user, selected_module }) {
  return {
    current_user,
    selected_module,
    level1Menus: current_user.data.menu?.level_1_menus,
    level2Menus: current_user.data.menu?.level_2_menus,
    level3Menus: current_user.data.menu?.level_3_menus,
  };
}

export default withRouter(connect(mapStateToProps, { selectModule })(Sidebar));
