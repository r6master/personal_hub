import React, { useEffect, useState } from 'react';
import ZinnoSpaceLobby from '../../Common/Icon/ZinnoSpaceLobby';
import { useSelector } from 'react-redux';
import UserAvatar from '../../Common/ETC/UserAvatar';
import Alarm from '../../Common/Button/Alarm';
import Setting from '../../Common/Button/Setting';
import { extractMenuByID, extractMenuByNames } from '../../../utils/auth';
import '../Style/Lobby.css';
import NotificationIcon from './NotificationIcon';
import { Link } from 'react-router-dom';
import { selectModule } from '../../../actions';
import { Avatar, Menu, MenuItem, Tooltip } from '@mui/material';
import SubMenu from './SubMenu';

const TopMenu = props => {
    const { menu, onClick, activateMenu } = props;

    const current_user = useSelector(state => state.current_user);
    const level1Menus = useSelector(state => state.current_user.data.menu?.level_1_menus);
    const level2Menus = useSelector(state => state.current_user.data.menu?.level_2_menus);
    const level3Menus = useSelector(state => state.current_user.data.menu?.level_3_menus);

    const [anchorEl, setAnchorEl] = React.useState(null);
    // const open = Boolean(anchorEl);
    const [selectedMenu, setSelectedMenu] = useState();
    const [selectedMenuId, setSelectedMenuId] = useState();
    const [openMenu, setOpenMenu] = useState({
        isSettingMenu: false,
        isNotificationMenu: false,
        isMyMenu: false,
    });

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

    const userToolMenus = extractMenuByNames(level1Menus, ['Setting', 'Notification', 'My']);

    // useEffect(() => {
    //     console.log(level3Menus);
    // }, [level3Menus]);

    // useEffect(() => {
    //     console.log(userToolMenus);
    // }, [userToolMenus]);

    const handleMenuClick = e => {
        onClick(e.target.value);
    };

    const handleMenuSelect = (module, id) => {
        console.log(module);
        selectModule(module, id);
        setSelectedMenu(module);
        setSelectedMenuId(id);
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
                {userToolMenus.map(({ feature_id, feature_name, icon_name }) => {
                    const extractedlevel3Menus = extractMenuByID(
                        level3Menus,
                        extractMenuByID(level2Menus, feature_id)[0]?.feature_id,
                    );
                    if (feature_name === 'Notification') {
                        return (
                            <>
                                <div key={feature_id} onClick={e => handleClick(e, feature_name)}>
                                    <NotificationIcon />
                                </div>
                                <Menu
                                    anchorEl={anchorEl}
                                    open={openMenu.isNotificationMenu}
                                    onClose={handleClose}
                                >
                                    {/* <SubMenu /> */}
                                </Menu>
                            </>
                        );
                    }

                    if (feature_name === 'My') {
                        return (
                            <>
                                {/* <Link
                                    key={feature_id}
                                    to={extractMenuByID(level2Menus, feature_id)[0]?.url}
                                    onClick={() => {
                                        handleMenuSelect('Personal', feature_id);
                                    }}
                                >
                                    <div>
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
                                </Link> */}

                                <div
                                    onClick={e => {
                                        handleClick(e, feature_name);
                                        handleMenuSelect('Personal', feature_id);
                                    }}
                                    // onClick={() => {
                                    //     handleMenuSelect('Personal', feature_id);
                                    // }}
                                >
                                    {current_user.data.profile_url ? (
                                        <Avatar
                                            // className={styles.UserAvatarWithSrc}
                                            src={`${current_user.data.profile_url}`}
                                            size={30}
                                        />
                                    ) : (
                                        <Avatar size={30}>
                                            {/* <Avatar className={styles.UserAvatar} size={30}> */}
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
                            </>
                        );
                    }
                    if (feature_name === 'Setting') {
                        return (
                            <>
                                <Tooltip title="Setting">
                                    <div
                                        onClick={e => {
                                            handleClick(e, feature_name);
                                            handleMenuSelect('Setting', feature_id);
                                        }}
                                    >
                                        <Setting />
                                    </div>
                                    {/* <Link
                                    to={extractedlevel3Menus[0]?.url}
                                    // className={styles.SVGIconContainer}
                                    onClick={() => {
                                        handleMenuSelect(feature_name, feature_id);
                                    }}
                                >
                                    <Setting />
                                </Link> */}
                                </Tooltip>
                                <Menu
                                    anchorEl={anchorEl}
                                    open={openMenu.isSettingMenu}
                                    onClose={handleClose}
                                >
                                    <SubMenu level1FeatureId={feature_id} />
                                </Menu>
                            </>
                        );
                    }
                })}
                {/* <div className="UserData">
                    <UserAvatar user={current_user.data} />
                    <label className="Body16">
                        {current_user.data.first_name + ' ' + current_user.data.last_name}
                    </label>
                </div> */}
            </div>
        </div>
    );
};
export default TopMenu;
