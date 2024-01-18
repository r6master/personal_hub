import React from 'react';
import * as commonTypes from '../type';
import styles from '../Styles/TopMenuResponsive.module.css';
import MenuHamburger from '../../Common/Icon/MenuHamburger';
import ZinnoSpaceLobby from '../../Common/Icon/ZinnoSpaceLobby';
import { useSelector } from 'react-redux';
import Cross from '../../Common/Icon/Cross';
import SideMenu from './SideMenu';

function TopMenuMobile({notificationMenuElement, settingMenuElement, onQrMenuOpen}) {
 
    const company = useSelector(state => state.company.data);
    const sideMenus = useSelector(state => state.current_user.data.menu?.side_menus);
    const currentUser = useSelector(state => state.current_user.data);

    const [isLoadLogo, setIsLoadLogo] = React.useState(true);
    const [showSideMenu, setShowSideMenu] = React.useState(false)

    const toggleSideMenu = () => {
        setShowSideMenu(!showSideMenu)
    }

    const closeSideMenu = () => {
        setShowSideMenu(false)
    }

    
    const renderLogo = () => {
        if (company.id && company.logo_url) {
            return (
                <img
                    src={company.logo_url}
                    alt="company logo"
                    onError={() => setIsLoadLogo(false)}
                />
            );
        } else {
            return <ZinnoSpaceLobby width={40} height={40} />;
        }
    };



    return (
        <>
        <div className={styles.TopMenuMobile}>
            <button className={styles.LobbyMenuButtonMobile} onClick={toggleSideMenu}>

                { <MenuHamburger size={40} />}
            </button>
            <button className={styles.LobbyLogoMobile}>
                {isLoadLogo === true ? renderLogo() : <ZinnoSpaceLobby width={40} height={40} />}
            </button>
            {     sideMenus.map(({feature_id}) => {
                            switch (feature_id) {
                                case commonTypes.MENU_NOTIFICATION:
                                    //nofi
                                    return notificationMenuElement(feature_id);
                                case commonTypes.MENU_SETTING:
                                    //setting
                                    if (
                                        currentUser.is_system_admin ||
                                        currentUser.is_company_admin
                                    ) {
                                        return settingMenuElement(feature_id);
                                    } else return null;
                                default:
                                    return null;
                            }
        })}
        </div>
        {showSideMenu && <SideMenu onCloseMenu={closeSideMenu} onQrMenuOpen={onQrMenuOpen}/>}
        </>
    );
}

export default TopMenuMobile;
