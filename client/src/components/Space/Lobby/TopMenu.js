import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectModule } from '../../../actions';
import { extractMenuByNames } from '../../../utils/auth';
import { Menu, Tooltip } from '@mui/material';
import ZinnoSpaceLobby from '../../Common/Icon/ZinnoSpaceLobby';
import Setting from '../../Common/Button/Setting';
import NotificationIcon from './NotificationIcon';
import SubMenu from './SubMenu';
import NotificationList from './NotificationList';
import { Link, useLocation } from 'react-router-dom';
import '../Style/Lobby.css';
import UserAvatar from '../../Common/ETC/UserAvatar';

const TopMenu = props => {
    const { menu } = props;

    const location = useLocation();
    const current_user = useSelector(state => state.current_user.data);
    const level1Menus = useSelector(state => state.current_user.data.menu?.level_1_menus);

    const [activateMenu, setActivateMenu] = useState(menu[0].type);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [openMenu, setOpenMenu] = useState({
        isSettingMenu: false,
        isNotificationMenu: false,
        isMyMenu: false,
    });

    useEffect(() => {
        if (!location.pathname.includes('resource') && !location.pathname.includes('space')) {
            setActivateMenu('');
        }

        if (location.pathname.includes('resource')) {
            setActivateMenu(menu[1].type);
        } else if (location.pathname.includes('space')) {
            setActivateMenu(menu[0].type);
        }
    }, [location.pathname]);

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

    const handleMenuClick = menuType => {
        setActivateMenu(menuType);
    };

    const handleMenuSelect = (module, id) => {
        selectModule(module, id);
    };

    return (
        <>
            {!location.pathname.includes('/space/view') && (
                <div className="TopMenu">
                    <Link
                        className="LogoContainer"
                        to={'/space/lobby'}
                        onClick={() => handleMenuClick('space')}
                    >
                        <ZinnoSpaceLobby />
                    </Link>
                    <div className="MenuContainer">
                        {menu.map(element => (
                            <Link
                                key={element.name}
                                className="Headline"
                                style={activateMenu === element.type ? { color: '#3E7BFA' } : null}
                                onClick={() => handleMenuClick(element.type)}
                                to={element.type === 'space' ? '/space/lobby' : '/resource/list'}
                            >
                                {element.name}
                            </Link>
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
                                            className="TopMenuContainer"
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
                                            {current_user.id && (
                                                <UserAvatar
                                                    user={{
                                                        first_name: current_user.first_name,
                                                        last_name: current_user.last_name,
                                                        profile_url: current_user.profile_url,
                                                    }}
                                                    size={36}
                                                />
                                            )}
                                        </div>

                                        <Menu
                                            anchorEl={anchorEl}
                                            open={openMenu.isMyMenu}
                                            onClose={handleClose}
                                            sx={{ display: 'flex', flexDirection: 'column' }}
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
            )}
        </>
    );
};
export default TopMenu;
