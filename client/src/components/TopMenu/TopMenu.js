import * as React from 'react';
import './Styles/TopMenu.css';
import * as commonTypes from '../type';
import ZinnoSpaceLobby from '../Common/Icon/ZinnoSpaceLobby';
import { useHistory } from 'react-router-dom';
import { Menu, Tooltip } from '@mui/material';
import Setting from '../Common/Button/Setting';
import NotificationIcon from './NotificationIcon';
import { extractMenuByNames } from '../../utils/auth';
import SubMenu from './SubMenu';
import NotificationList from './NotificationList';
import { useDispatch, useSelector } from 'react-redux';
import UserAvatar from '../Common/ETC/UserAvatar';
import { fetchCompanyData, selectModule } from '../../actions';
import { useLocation } from 'react-router-dom';
import IconProfile from '../Common/Icon/IconProfile';

const TopMenu = props => {
    const history = useHistory();
    const dispatch = useDispatch();
    const location = useLocation();
    const [activateMenu, setActivateMenu] = React.useState(null);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const current_user = useSelector(state => state.current_user.data);
    const companyLogo = useSelector(state => state.company.data.logo_url);
    const company = useSelector(state => state.company.data);
    const level1Menus = useSelector(state => state.current_user.data.menu?.level_1_menus);
    const [openMenu, setOpenMenu] = React.useState({
        isSettingMenu: false,
        isNotificationMenu: false,
        isMyMenu: false,
    });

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

    const renderLogo = () => {
        if (company.id && company.logo_url) {
            return <img src={companyLogo} alt="company logo" />;
        } else {
            return <ZinnoSpaceLobby />;
        }
    };

    const handleMenuClick = (menuType, url) => {
        setActivateMenu(menuType);
        history.push(url);
    };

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

    const handleMenuSelect = (module, id) => {
        selectModule(module, id);
    };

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
                                    commonTypes.MAIN_MENU_SPACE.url,
                                )
                            }
                        >
                            {renderLogo()}
                        </button>
                        <div className="MenuContainer">
                            {commonTypes.menu.map(element => (
                                <button
                                    key={element.name}
                                    className={
                                        activateMenu === element.type
                                            ? 'ButtonText3 Menu Active'
                                            : 'ButtonText3 Menu'
                                    }
                                    onClick={() => handleMenuClick(element.type, element.url)}
                                >
                                    {element.name}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="RightContent">
                        {userToolMenus.map(({ feature_id, feature_name }) => {
                            if (feature_name === 'Notification') {
                                return (
                                    <React.Fragment key={feature_id}>
                                        <div
                                            className="NotificationIcon"
                                            onClick={e => {
                                                handleClick(e, feature_name);
                                            }}
                                        >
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
                                            className="ProfileIcon ButtonText3"
                                            onClick={e => {
                                                handleClick(e, feature_name);
                                                handleMenuSelect('Personal', feature_id);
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
                                                    />
                                                </div>
                                            )}
                                            <span>{`${current_user.first_name} ${current_user.last_name}`}</span>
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
                            // if (feature_name === 'Setting') {
                            //     return (
                            //         <React.Fragment key={feature_id}>
                            //             <Tooltip title="Setting">
                            //                 <div
                            //                     onClick={e => {
                            //                         handleClick(e, feature_name);
                            //                         handleMenuSelect('Setting', feature_id);
                            //                     }}
                            //                 >
                            //                     <Setting size={'30'} />
                            //                 </div>
                            //             </Tooltip>
                            //             <Menu
                            //                 anchorEl={anchorEl}
                            //                 open={openMenu.isSettingMenu}
                            //                 onClose={handleClose}
                            //             >
                            //                 <SubMenu level1FeatureId={feature_id} />
                            //             </Menu>
                            //         </React.Fragment>
                            //     );
                            // }
                        })}
                    </div>
                </div>
            )}
        </>
    );
};
export default TopMenu;
