import React, { useState } from 'react';
import ZinnoSpaceLobby from '../../Common/Icon/ZinnoSpaceLobby';
import { useSelector } from 'react-redux';
import Setting from '../../Common/Button/Setting';
import { extractMenuByNames } from '../../../utils/auth';
import '../Style/Lobby.css';
import NotificationIcon from './NotificationIcon';
import { selectModule } from '../../../actions';
import { Avatar, Menu, Tooltip } from '@mui/material';
import SubMenu from './SubMenu';
import NotificationList from './NotificationList';

const TopMenu = props => {
    const { menu, onClick, activateMenu } = props;

    const current_user = useSelector(state => state.current_user);
    const level1Menus = useSelector(state => state.current_user.data.menu?.level_1_menus);

    const [anchorEl, setAnchorEl] = React.useState(null);
    const [openMenu, setOpenMenu] = useState({
        isSettingMenu: false,
        isNotificationMenu: false,
        isMyMenu: false,
    });

    const userToolMenus = extractMenuByNames(level1Menus, ['Setting', 'Notification', 'My']);
    const handleClick = (event, feature_name) => {
        setAnchorEl(event.currentTarget);
        switch (feature_name) {
            case 'Setting':
                return setOpenMenu({ ...openMenu, isSettingMenu: true });
            case 'Notification':
                return setOpenMenu({ ...openMenu, isNotificationMenu: true });
            case 'My':
                return setOpenMenu({ ...openMenu, isMyMenu: true });
        }
    };
    const handleClose = () => {
        setAnchorEl(null);
        setOpenMenu({ isSettingMenu: false, isNotificationMenu: false, isMyMenu: false });
    };

    const handleMenuClick = e => {
        onClick(e.target.value);
    };

    const handleMenuSelect = (module, id) => {
        selectModule(module, id);
    };

    return (
        <div className="TopMenu">
            <div className="LogoContainer">
                <ZinnoSpaceLobby />
            </div>
            <div className="MenuContainer">
                {menu.map(element => (
                    <button
                        key={element.name}
                        className="DropdownButtonText"
                        style={activateMenu === element.type ? { color: '#3E7BFA' } : null}
                        onClick={handleMenuClick}
                        value={element.type}
                    >
                        {element.name}
                    </button>
                ))}
            </div>

            <div className="UserTool">
                {userToolMenus.map(({ feature_id, feature_name }) => {
                    if (feature_name === 'Notification') {
                        return (
                            <React.Fragment key={feature_id}>
                                <div onClick={e => handleClick(e, feature_name)}>
                                    <NotificationIcon />
                                </div>
                                <Menu
                                    anchorEl={anchorEl}
                                    open={openMenu.isNotificationMenu}
                                    onClose={handleClose}
                                >
                                    <NotificationList />
                                </Menu>
                            </React.Fragment>
                        );
                    }

                    if (feature_name === 'My') {
                        return (
                            <React.Fragment key={feature_id}>
                                <div
                                    onClick={e => {
                                        handleClick(e, feature_name);
                                        handleMenuSelect('Personal', feature_id);
                                    }}
                                >
                                    {current_user.data.profile_url ? (
                                        <Avatar
                                            src={`${current_user.data.profile_url}`}
                                            size={30}
                                        />
                                    ) : (
                                        <Avatar size={30}>
                                            {current_user.data.first_name.charAt(0)}
                                            {current_user.data.last_name.charAt(0)}
                                        </Avatar>
                                    )}
                                </div>

                                <Menu
                                    anchorEl={anchorEl}
                                    open={openMenu.isMyMenu}
                                    onClose={handleClose}
                                >
                                    <SubMenu level1FeatureId={feature_id} />
                                </Menu>
                            </React.Fragment>
                        );
                    }
                    if (feature_name === 'Setting') {
                        return (
                            <React.Fragment key={feature_id}>
                                <Tooltip title="Setting">
                                    <div
                                        onClick={e => {
                                            handleClick(e, feature_name);
                                            handleMenuSelect('Setting', feature_id);
                                        }}
                                    >
                                        <Setting size={'30'} />
                                    </div>
                                </Tooltip>
                                <Menu
                                    anchorEl={anchorEl}
                                    open={openMenu.isSettingMenu}
                                    onClose={handleClose}
                                >
                                    <SubMenu level1FeatureId={feature_id} />
                                </Menu>
                            </React.Fragment>
                        );
                    }
                })}
            </div>
        </div>
    );
};
export default TopMenu;
