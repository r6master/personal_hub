import * as React from 'react';
import QRCode from 'qrcode.react';
import { Modal } from '@mui/material';
import './Styles/TopMenu.css';
import * as commonTypes from './type';
import ZinnoSpaceLobby from '../Common/Icon/ZinnoSpaceLobby';
import SpaceActive from '../Common/Icon/SpaceActive';
import SpaceInactive from '../Common/Icon/SpaceInactive';
import ContentActive from '../Common/Icon/ContentActive';
import ContentInactive from '../Common/Icon/ContentInactive';
import CrossButton from '../Common/Button/Cross';
import { useHistory } from 'react-router-dom';
import { Menu } from '@mui/material';
import Setting from '../Common/Button/Setting';
import NotificationIcon from './NotificationIcon';
import { setToken, setRefreshToken, checkTokenExpire } from '../../utils/auth';
import OptionDropDown from '../Common/ETC/OptionDropDown';
import { StyledToolTip } from '../Common/Style/CommonComponentStyle';
import NotificationList from './NotificationList';
import { useDispatch, useSelector } from 'react-redux';
import UserAvatar from '../Common/ETC/UserAvatar';
import { fetchCompanyData, selectModule } from '../../actions';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import useDisplay from '../../utils/CustomHooks/useDisplay';
import TopMenuMobile from './ResponsiveComponents/TopMenuMobile';

const notificationMenuStyling = {
    boxShadow: '0px 1px 8px rgba(0, 0, 0, 0.13)',
    marginTop: '16px',
    position: 'absolute',
    borderRadius: '20px',
};
const notificationMenuMobileStyling = {
    width:'100%',
    maxWidth:'100%',
    maxHeight:'calc(100% - 61px)',
    height:'100%',
    left:'0 !important',
    top: '61px !important' 
};

const myMenuStyling = {
    boxShadow: '0px 4px 13px rgba(0, 0, 0, 0.25)',
    borderRadius: '12px',
    backgroundColor: '#ffffff',
    marginTop: '8px',
};

const TopMenu = props => {
    const { setIsRefresh, isRefresh, onRendered } = props;
    const history = useHistory();
    const {display} = useDisplay()
    const dispatch = useDispatch();
    const location = useLocation();
    const [activateMenu, setActivateMenu] = React.useState(null);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [isLoadLogo, setIsLoadLogo] = React.useState(true);
    const [openTooltip, setOpenTooltip] = React.useState({
        notification: false,
        setting: false,
        profile: false,
    });
    const current_user = useSelector(state => state.current_user.data);
    const companyLogo = useSelector(state => state.company.data.logo_url);
    const company = useSelector(state => state.company.data);

    const mainMenus = useSelector(state => state.current_user.data.menu?.main_menus);
    const sideMenus = useSelector(state => state.current_user.data.menu?.side_menus);
    const subMenus = useSelector(state => state.current_user.data.menu?.sub_menus);
    const unreadNotis = useSelector(state => state.notifications.is_remain_unread);

    const [openMenu, setOpenMenu] = React.useState({
        isSettingMenu: false,
        isNotificationMenu: false,
        isMyMenu: false,
    });

    const [isQROpen, setIsQROpen] = React.useState(false);
    const [qr, setQr] = React.useState(null);

    const qrRef = React.useRef(null);

    React.useEffect(() => {
        dispatch(fetchCompanyData(current_user.company_id));
    }, []);

    React.useEffect(() => {
        //헤더가 렌더링 된 이후 다른 컴포넌트를 렌더링 하기 위함
        onRendered(true);
    }, [onRendered]);
    

    React.useEffect(() => {
        const currentMenu = mainMenus.find(element => {
            return location.pathname === element.url;
        });
        if (currentMenu) {
            setActivateMenu(currentMenu.feature_id);
        } else setActivateMenu(null);
    }, [location.pathname]);

    React.useEffect(() => {
        if (current_user) {
            fetchQR(current_user.id);
        }
        return () => setQr(null);
    }, [current_user]);

    const fetchQR = async id => {
        const request = await axios.get(`/api/qr?id=${id}`, await checkTokenExpire());
        let { is_success, result } = request.data;
        if (is_success) {
            setQr(result + '&module_name=glass');
        }
        return is_success;
    };

    const handleQRClose = () => {
        setIsQROpen(false);
    };

    const handleClickOutside = event => {
        if (qrRef.current && !qrRef.current.contains(event.target)) {
            handleQRClose();
        }
    };

    React.useEffect(() => {
        document.addEventListener('click', handleClickOutside, true);
        return () => {
            document.removeEventListener('click', handleClickOutside, true);
        };
    }, []);

    const handleMenuClick = (menuID, url) => {
        setActivateMenu(menuID);
        history.push(url);
    };

    const handleClick = (event, feature_id) => {
        setAnchorEl(event.currentTarget);
        handleTooltipStatus(false, feature_id);
        switch (feature_id) {
            case commonTypes.MENU_SETTING:
                return setOpenMenu({ ...openMenu, isSettingMenu: true });
            case commonTypes.MENU_NOTIFICATION:
                return setOpenMenu({ ...openMenu, isNotificationMenu: true });
            case commonTypes.MENU_PROFILE:
                return setOpenMenu({ ...openMenu, isMyMenu: true });
            default:
                break;
        }
    };

    const handleTooltipStatus = (value, id) => {
        switch (id) {
            case commonTypes.MENU_SETTING:
                return setOpenTooltip({ ...openTooltip, setting: value });
            case commonTypes.MENU_NOTIFICATION:
                return setOpenTooltip({ ...openTooltip, notification: value });
            case commonTypes.MENU_PROFILE:
                return setOpenTooltip({ ...openTooltip, profile: value });
            default:
                break;
        }
    };

    const handleClose = () => {
        setAnchorEl(null);
        setOpenMenu({ isSettingMenu: false, isNotificationMenu: false, isMyMenu: false });
    };

    const handleMenuSelect = (module, id) => {
        selectModule(module, id);
    };

    const renderLogo = () => {
        if (company.id && company.logo_url) {
            return (
                <img src={companyLogo} alt="company logo" onError={() => setIsLoadLogo(false)} />
            );
        } else {
            return <ZinnoSpaceLobby width={40} height={40} />;
        }
    };

    const renderIcon = (active, iconName) => {
        switch (iconName) {
            case 'space':
                if (active) return <SpaceActive size={16} color={'#2D3E60'} />;
                else return <SpaceInactive size={16} color={'#2D3E60'} />;
            case 'content':
                if (active) return <ContentActive size={16} color={'#2D3E60'} />;
                else return <ContentInactive size={16} color={'#2D3E60'} />;
            default:
                break;
        }
    };

    const renderNotificationMenu = (feature_id, feature_name) => {
        return (
            <React.Fragment key={feature_id}>
                <StyledToolTip
                    title="Notification"
                    open={openTooltip.notification}
                    onOpen={() => handleTooltipStatus(true, feature_id)}
                    onClose={() => handleTooltipStatus(false, feature_id)}
                    onMouseEnter={() => handleTooltipStatus(true, feature_id)}
                    onMouseLeave={() => handleTooltipStatus(false, feature_id)}
                >
                    <div
                        className="MenuIcon"
                        onClick={e => {
                            handleClick(e, feature_id);
                        }}
                        onTouchEnd={e => {
                            e.stopPropagation();
                            e.preventDefault();
                            handleClick(e, feature_id);
                        }}
                    >
                        <NotificationIcon unreadNotis={unreadNotis} color={openMenu.isNotificationMenu ? '#e6e6e6' : ''}/>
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
                        sx: {height:'100%'}
                    }}
                    PaperProps={{
                        sx: display === 'mobile' ? notificationMenuMobileStyling : notificationMenuStyling,
                    }}
                    anchorEl={anchorEl}
                    open={openMenu.isNotificationMenu}
                    onClose={handleClose}
                >
                    <NotificationList userID={current_user.id} handleClickedJoin={handleClickedJoin} />
                </Menu>
            </React.Fragment>
        );
    };

    const handleClickedJoin = (spaceID) => {
        if(spaceID) {
            console.log(`user directly joined space : ${spaceID}`);
            setOpenMenu({ ...openMenu, isNotificationMenu: false });
        }
    }

    const handleProfileClick = () => {
        handleClose();
        history.push('/profile/info');
    };

    const handleUsageClick = () => {
        handleClose();
        history.push('/profile/usage');
    };

    const handleQRMenuClick = () => {
        handleClose();
        setIsQROpen(true);
    };

    const handleLogoutClick = async () => {
        setToken('');
        setRefreshToken('');
        window.location.href = '/';
        await axios.put('/api/logout', {id:current_user.id, email: current_user.email});
    };

    const renderMyMenu = feature_id => {
        return (
            <React.Fragment key={feature_id}>
                <StyledToolTip
                    title="Profile"
                    open={openTooltip.profile}
                    onOpen={() => handleTooltipStatus(true, feature_id)}
                    onClose={() => handleTooltipStatus(false, feature_id)}
                    onMouseEnter={() => handleTooltipStatus(true, feature_id)}
                    onMouseLeave={() => handleTooltipStatus(false, feature_id)}
                >
                    <div
                        className="ProfileIcon ButtonText3"
                        onClick={e => {
                            handleClick(e, feature_id);
                        }}
                        onTouchEnd={e => {
                            e.stopPropagation(); 
                            e.preventDefault();
                            handleClick(e, feature_id);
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
                        <span
                            style={{ marginBottom: '1px', color: '#4C4C4C' }}
                        >{`${current_user.first_name} ${current_user.last_name}`}</span>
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
                        sx: myMenuStyling,
                    }}
                    anchorEl={anchorEl}
                    open={openMenu.isMyMenu}
                    onClose={handleClose}
                >
                    <div className="MyMenuList">
                        <div className="UserInfo">
                            <div className="ButtonText3" style={{ color: '#4C4C4C' }}>
                                {current_user.first_name} {current_user.last_name}
                            </div>
                            <div className="Caption2" style={{ color: '#7F7F7F' }}>
                                {current_user.email}
                            </div>
                        </div>
                        <div className="MyMenuListItem Body1" onClick={handleProfileClick} onTouchEnd={(e) => {e.stopPropagation(); e.preventDefault(); handleProfileClick();}}>
                            Profile
                        </div>
                        <div className="MyMenuListItem Body1" onClick={handleQRMenuClick} onTouchEnd={(e) => {e.stopPropagation(); e.preventDefault(); handleQRMenuClick();}}>
                            QR Code
                        </div>
                        <div className="MyMenuListItem Body1" onClick={handleUsageClick} onTouchEnd={(e) => {e.stopPropagation(); e.preventDefault(); handleUsageClick();}}>
                            Usage
                        </div>
                        <div className="MyMenuListItem Body1" onClick={handleLogoutClick} onTouchEnd={(e) => {e.stopPropagation(); e.preventDefault(); handleLogoutClick();}}>
                            <div style={{ color: '#FF6565' }}>Log Out</div>
                        </div>
                    </div>
                </Menu>
            </React.Fragment>
        );
    };

    const renderSubMenu = feature_id => {
        const subMenuTitles = ['Settings'];
        let subMenuContents = subMenus.filter(element => element.parent_id === feature_id);
        let subMenuContentNodes = [];
        for (let i = 0; i < subMenuContents.length; i++) {
            subMenuContentNodes.push({
                title: <span className="Body1">{subMenuContents[i].feature_name}</span>,
                onClick: () => history.push(`${subMenuContents[i].url}`),
            });
        }
        return [subMenuTitles, [subMenuContentNodes]];
    };

    const renderSetting = feature_id => {
        const [subMenuNames, subMenuContents] = renderSubMenu(feature_id);
        return (
            <React.Fragment key={feature_id}>
                <StyledToolTip
                    title="Setting"
                    open={openTooltip.setting}
                    onOpen={() => handleTooltipStatus(true, feature_id)}
                    onClose={() => handleTooltipStatus(false, feature_id)}
                    onMouseEnter={() => handleTooltipStatus(true, feature_id)}
                    onMouseLeave={() => handleTooltipStatus(false, feature_id)}
                >
                    <div
                        className="MenuIcon"
                        onClick={e => {
                            handleClick(e, feature_id);
                            handleMenuSelect('Setting', feature_id);
                        }}
                        onTouchEnd={e => {
                            e.stopPropagation();
                            e.preventDefault();
                            handleClick(e, feature_id);
                            handleMenuSelect('Setting', feature_id);
                        }}
                    >
                        <Setting size={'32'} isDisableRipple={true} />
                    </div>
                </StyledToolTip>
                <OptionDropDown
                    anchorEl={anchorEl}
                    isMoreOptions={openMenu.isSettingMenu}
                    closeMoreOptions={handleClose}
                    subTitles={subMenuNames}
                    childNodes={subMenuContents}
                    margin="16px 0px 0px 0px"
                />
            </React.Fragment>
        );
    };

    const renderQRModal = (
        <Modal
            open={isQROpen}
            onClose={handleQRClose}
            BackdropProps={{ style: { backgroundColor: 'rgba(0, 0, 0, 0.2)' } }}
            ref={qrRef}
        >
            <div className="QRModal">
                <div className="QRHeader">
                    <div className="ButtonText1 Title">QR Code</div>
                    <div className="QRClose">
                        <CrossButton onClick={() => setIsQROpen(false)} size={24} />
                    </div>
                </div>
                <div className="QRLayout">
                    <div className="QRContainer">
                        {qr && <QRCode value={JSON.stringify(qr)} size={240} />}
                    </div>
                    <div className="QRDescription">
                        <div className="SmallTitle" style={{ color: '#000000' }}>
                            Sign in with QR Code
                        </div>
                        <div className="Caption1" style={{ color: '#4c4c4c' }}>
                            Scan this with the Scanner app to sign in instantly.
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );

    const handleLogoClick = () => {
        const isMainMenu = mainMenus.find(menu => {
           return menu.url === location.pathname
        })

        if(isMainMenu) return setIsRefresh(!isRefresh);
      
        history.push(mainMenus[0].url)
    }

    return (
        <>
            {!location.pathname.includes('/space/view') && (display !== 'mobile') && (
                <div className="TopMenu">
                    <div className="LeftContent">
                        <button className="Logo" onClick={handleLogoClick}>
                            {isLoadLogo === true ? (
                                renderLogo()
                            ) : (
                                <ZinnoSpaceLobby width={40} height={40} />
                            )}
                        </button>
                        <div className="MenuContainer">
                            {
                            
                            mainMenus.map(element => {
                                let active = activateMenu === element.feature_id;
                                return (
                                    <button
                                        key={element.feature_id}
                                        className={
                                            'Menu ' +
                                            (active ? 'ButtonText1 Active' : 'ButtonText2')
                                        }
                                        onClick={() =>
                                            handleMenuClick(element.feature_id, element.url)
                                        }
                                    >
                                        {renderIcon(active, element.icon_name)}
                                        {element.feature_name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    <div className="RightContent">
                        {sideMenus.map(({ feature_id, feature_name }) => {
                            switch (feature_id) {
                                case commonTypes.MENU_NOTIFICATION:
                                    //nofi
                                    return renderNotificationMenu(feature_id, feature_name);
                                case commonTypes.MENU_PROFILE:
                                    //profile
                                    return renderMyMenu(feature_id, feature_name);
                                case commonTypes.MENU_SETTING:
                                    //setting
                                    if (
                                        current_user.is_system_admin ||
                                        current_user.is_company_admin
                                    ) {
                                        return renderSetting(feature_id);
                                    } else return null;
                                default:
                                    return null;
                            }
                        })}
                    </div>
                </div>
            )}
            {!location.pathname.includes('/space/view') && (display === 'mobile') && (
                <TopMenuMobile notificationMenuElement={renderNotificationMenu} onQrMenuOpen={handleQRMenuClick}/>
            )}
            {renderQRModal}
        </>
    );
};
export default TopMenu;

