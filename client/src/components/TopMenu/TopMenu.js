import * as React from 'react';
import './Styles/TopMenu.css';
import * as commonTypes from './type';
import ZinnoSpaceLobby from '../Common/Icon/ZinnoSpaceLobby';
import SpaceActive from '../Common/Icon/SpaceActive';
import SpaceInactive from '../Common/Icon/SpaceInactive';
import ContentActive from '../Common/Icon/ContentActive';
import ContentInactive from '../Common/Icon/ContentInactive';
import { useHistory } from 'react-router-dom';
import { Menu } from '@mui/material';
import Setting from '../Common/Button/Setting';
import NotificationIcon from './NotificationIcon';
import { extractMenuByNames, extractMenuByID } from '../../utils/auth';
import OptionDropDown from '../Common/ETC/OptionDropDown';
import { StyledToolTip } from '../Common/Style/CommonComponentStyle';
import NotificationList from './NotificationList';
import { useDispatch, useSelector } from 'react-redux';
import UserAvatar from '../Common/ETC/UserAvatar';
import { fetchCompanyData, selectModule } from '../../actions';
import { useLocation } from 'react-router-dom';

const notificationMenuStyling = {
    boxShadow: '0px 1px 8px rgba(0, 0, 0, 0.13)',
    marginTop: '16px',
    position: 'absolute',
    borderRadius: '20px',
};

const TopMenu = props => {
    const history = useHistory();
    const dispatch = useDispatch();
    const location = useLocation();
    const [activateMenu, setActivateMenu] = React.useState(null);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [isLoadLogo, setIsLoadLogo] = React.useState(true);
    const [openTooltip, setOpenTooltip] = React.useState({
        notification: false,
        setting: false,
        profile: false
    });
    const current_user = useSelector(state => state.current_user.data);
    const companyLogo = useSelector(state => state.company.data.logo_url);
    const company = useSelector(state => state.company.data);

    const level1Menus = useSelector(state => state.current_user.data.menu?.level_1_menus);
    const level2Menus = useSelector(state => state.current_user.data.menu?.level_2_menus);
    const level3Menus = useSelector(state => state.current_user.data.menu?.level_3_menus);

    const [openMenu, setOpenMenu] = React.useState({
        isSettingMenu: false,
        isNotificationMenu: false,
    });
    const [isRemain, setIsRemain] = React.useState(false);
    const notifications = useSelector(state => state.notifications.data);

    const userToolMenus = extractMenuByNames(level1Menus, ['Setting', 'Notification', 'My']);

    React.useEffect(() => {
        dispatch(fetchCompanyData(current_user.company_id));
    }, []);

    React.useEffect(() => {
        const currentPath = commonTypes.menu.find(element => {
            return location.pathname === element.url;
        });
        if (currentPath) {
            setActivateMenu(currentPath.type);
        } else setActivateMenu(null);
    }, [location.pathname]);

    React.useEffect(() => {
        const unread = notifications.filter(notification => notification.time_read === null);
        if (unread.length > 0) {
            setIsRemain(true)
        } else {
            setIsRemain(false)
        }
    }, [notifications])

    const handleMenuClick = (menuType, url) => {
        setActivateMenu(menuType);
        history.push(url);
    };

    const handleClick = (event, feature_name) => {
        setAnchorEl(event.currentTarget);
        handleTooltipStatus(false, feature_name)
        switch (feature_name) {
            case 'Setting':
                return setOpenMenu({ ...openMenu, isSettingMenu: true });
            case 'Notification':
                return setOpenMenu({ ...openMenu, isNotificationMenu: true });
            case 'My':
                return history.push('/profile/info');
        }
    };

    const handleTooltipStatus = (value, name) => {
        switch (name) {
            case 'Setting':
                return setOpenTooltip({ ...openTooltip, setting: value });
            case 'Notification':
                return setOpenTooltip({ ...openTooltip, notification: value });
            case 'My':
                return setOpenTooltip({ ...openTooltip, profile: value });
        }
    }

    const handleClose = () => {
        setAnchorEl(null);
        setOpenMenu({ isSettingMenu: false, isNotificationMenu: false });
    };

    const handleMenuSelect = (module, id) => {
        selectModule(module, id);
    };

    const renderLogo = () => {
        if (company.id && company.logo_url) {
            return <img src={companyLogo} alt="company logo" onError={() => setIsLoadLogo(false)} />;
        } else {
            return <ZinnoSpaceLobby width={40} height={40} />;
        }
    };

    const renderIcon = (active, name) => {
        switch (name) {
            case 'Space':
                if (active) return <SpaceActive size={16} color={'#2D3E60'} />
                else return <SpaceInactive size={16} color={'#2D3E60'} />

            case 'Content':
                if (active) return <ContentActive size={16} color={'#2D3E60'} />
                else return <ContentInactive size={16} color={'#2D3E60'} />
        }
    }


    const renderNotificationMenu = (feature_id, feature_name) => {
        return (
            <React.Fragment key={feature_id} >
                <StyledToolTip title="Notification" open={openTooltip.notification}
                    onOpen={() => handleTooltipStatus(true, feature_name)}
                    onClose={() => handleTooltipStatus(false, feature_name)}
                    onMouseEnter={() => handleTooltipStatus(true, feature_name)}
                    onMouseLeave={() => handleTooltipStatus(false, feature_name)}
                >
                    <div
                        className="MenuIcon"
                        onClick={e => {
                            handleClick(e, feature_name);
                        }}
                    >
                        <NotificationIcon isRemain={isRemain} />
                    </div>
                </StyledToolTip>
                <Menu
                    anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'left',
                    }}
                    transformOrigin={{
                        vertical: 'top',
                        horizontal: 'left',
                    }}
                    MenuListProps={{
                        disablePadding: true,
                    }}
                    PaperProps={{
                        sx: notificationMenuStyling
                    }}
                    anchorEl={anchorEl}
                    open={openMenu.isNotificationMenu}
                    onClose={handleClose}
                >
                    <NotificationList isRemain={isRemain} notifications={notifications} />
                </Menu>
            </React.Fragment>
        );
    };

    const renderMyMenu = (feature_id, feature_name) => {
        return (
            <React.Fragment key={feature_id}>
                <StyledToolTip title="Profile" open={openTooltip.profile}
                    onOpen={() => handleTooltipStatus(true, feature_name)}
                    onClose={() => handleTooltipStatus(false, feature_name)}
                    onMouseEnter={() => handleTooltipStatus(true, feature_name)}
                    onMouseLeave={() => handleTooltipStatus(false, feature_name)}
                >
                    <div
                        className="ProfileIcon ButtonText3"
                        onClick={e => {
                            handleClick(e, feature_name);
                        }}
                    >
                        {current_user.id && (
                            <div>
                                <UserAvatar
                                    user={{
                                        first_name: current_user.first_name,
                                        last_name: current_user.last_name,
                                        profile_url: current_user.profile_url,
                                    }}
                                    size={32}
                                    isAvatarTooltip={false}
                                />
                            </div>
                        )}
                        <span style={{ marginBottom: '1px', color: '#4C4C4C' }}>{`${current_user.first_name} ${current_user.last_name}`}</span>
                    </div>
                </StyledToolTip>
            </React.Fragment>
        );
    };

    const renderSubMenu = (feature_id) => {
        const subMenuTitles = extractMenuByID(level2Menus, feature_id);
        const subMenuTitleNames = subMenuTitles.map(menu => menu.feature_name);
        let subMenuContents = [];
        for (let i = 0; i < subMenuTitles.length; i++) {
            let tmp = extractMenuByID(level3Menus, subMenuTitles[i].feature_id);
            subMenuContents.push(tmp);
        };
        let subMenuContentNodes = [];
        for (let i = 0; i < subMenuContents.length; i++) {
            let result = [];
            subMenuContents[i].map((node) => {
                result.push(
                    {
                        title: <span className="Body1">{node.feature_name}</span>,
                        onClick: () => history.push(`${node.url}`)
                    }
                )
            })
            subMenuContentNodes.push(result);
        }
        return [subMenuTitleNames, subMenuContentNodes]
    }

    const renderSetting = (feature_id, feature_name) => {
        const [subMenuNames, subMenuContents] = renderSubMenu(feature_id);
        return (
            <React.Fragment key={feature_id}>
                <StyledToolTip title="Setting" open={openTooltip.setting}
                    onOpen={() => handleTooltipStatus(true, feature_name)}
                    onClose={() => handleTooltipStatus(false, feature_name)}
                    onMouseEnter={() => handleTooltipStatus(true, feature_name)}
                    onMouseLeave={() => handleTooltipStatus(false, feature_name)}
                >
                    <div
                        className="MenuIcon"
                        onClick={e => {
                            handleClick(e, feature_name);
                            handleMenuSelect('Setting', feature_id);
                        }}
                    >
                        <Setting size={'32'} isDisableRipple={true} />
                    </div>
                </StyledToolTip>
                <OptionDropDown anchorEl={anchorEl}
                    isMoreOptions={openMenu.isSettingMenu}
                    closeMoreOptions={handleClose}
                    subTitles={subMenuNames}
                    childNodes={subMenuContents} margin="16px 0px 0px 0px" />
            </React.Fragment>
        )
    }

    return (
        <>
            {!location.pathname.includes('/space/view') && (
                <div className="TopMenu">
                    <div className="LeftContent">
                        <button
                            className="Logo"
                            onClick={() =>
                                handleMenuClick(
                                    commonTypes.MAIN_MENU_SPACE.type,
                                    '/',
                                )
                            }
                        >
                            {isLoadLogo === true ? renderLogo() : <ZinnoSpaceLobby width={40} height={40} />}
                        </button>
                        <div className="MenuContainer">
                            {commonTypes.menu.map(element => {
                                let active = activateMenu === element.type
                                return (
                                    <button
                                        key={element.name}
                                        className={'Menu ' + (
                                            active
                                                ? 'ButtonText1 Active'
                                                : 'ButtonText2'
                                        )
                                        }
                                        onClick={() => handleMenuClick(element.type, element.url)}
                                    >
                                        {renderIcon(active, element.name)}{element.name}
                                    </button>
                                )
                            }
                            )}
                        </div>
                    </div>
                    <div className="RightContent">
                        {userToolMenus.map(({ feature_id, feature_name }) => {
                            switch (feature_name) {
                                case 'Notification':
                                    return renderNotificationMenu(feature_id, feature_name);
                                case 'My':
                                    return renderMyMenu(feature_id, feature_name);
                                case 'Setting':
                                    if (current_user.is_system_admin || current_user.is_company_admin) {
                                        return renderSetting(feature_id, feature_name);
                                    } else return null;
                                default:
                                    return null;
                            }
                        })}
                    </div>
                </div>
            )}
        </>
    );
};
export default TopMenu;
