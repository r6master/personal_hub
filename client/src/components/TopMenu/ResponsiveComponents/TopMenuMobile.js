import React from 'react';
import * as commonTypes from '../type';
import styles from '../Styles/TopMenuResponsive.module.css';
import MenuHamburger from '../../Common/Icon/MenuHamburger';
import ZinnoSpaceLobby from '../../Common/Icon/ZinnoSpaceLobby';
import { useSelector } from 'react-redux';
import SideMenu from './SideMenu';

function TopMenuMobile({ notificationMenuElement, onQrMenuOpen }) {
    const company = useSelector(state => state.company.data);
    const sideMenus = useSelector(state => state.current_user.data.menu?.side_menus);

    const [isLoadLogo, setIsLoadLogo] = React.useState(true);
    const [showSideMenu, setShowSideMenu] = React.useState(false);

    const toggleSideMenu = () => {
        setShowSideMenu(!showSideMenu);
    };

    const closeSideMenu = () => {
        setShowSideMenu(false);
    };

    const renderLogo = () => {
        if (company.id && company.logo_url) {
            return (
                <>
                    <img
                        src={company.logo_url}
                        alt="company logo"
                        onError={() => setIsLoadLogo(false)}
                        style={{height:'40px'}}
                    />
                    {/* {company?.name ? <div className='SmallTitle'>{company.name}</div> : null} */}
                </>
            );
        } else if (company?.name && !company?.logo_url) {
            return (
                <>
                    <ZinnoSpaceLobby width={40} height={40} />
                    {company?.name ? <div className='Title2'>{company.name}</div> : null}
                </>
            );
        } else {
            return <ZinnoSpaceLobby width={40} height={40} />;
        }
    };

    return (
        <>
            <div className={styles.TopMenuMobile}>
                <button className={styles.LobbyMenuButtonMobile} onClick={toggleSideMenu}>
                    {<MenuHamburger size={40} color={showSideMenu ? '#e6e6e6' : ''} />}
                </button>
                <button className={styles.LobbyLogoMobile}>
                    {isLoadLogo === true ? (
                        renderLogo()
                    ) : (
                        <ZinnoSpaceLobby width={40} height={40} />
                    )}
                </button>
                {sideMenus.map(({ feature_id }) => {
                    switch (feature_id) {
                        case commonTypes.MENU_NOTIFICATION:
                            return notificationMenuElement(feature_id);

                        default:
                            return null;
                    }
                })}
            </div>
            {showSideMenu && <SideMenu onCloseMenu={closeSideMenu} onQrMenuOpen={onQrMenuOpen} />}
        </>
    );
}

export default TopMenuMobile;
