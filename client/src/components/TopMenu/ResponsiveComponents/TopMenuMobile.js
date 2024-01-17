import React from 'react';
import * as commonTypes from '../type';
import styles from '../Styles/TopMenuResponsive.module.css';
import MenuHamburger from '../../Common/Icon/MenuHamburger';
import ZinnoSpaceLobby from '../../Common/Icon/ZinnoSpaceLobby';
import { useSelector } from 'react-redux';

function TopMenuMobile({notificationMenuElement}) {
    const company = useSelector(state => state.company.data);
    const sideMenus = useSelector(state => state.current_user.data.menu?.side_menus);

    const [isLoadLogo, setIsLoadLogo] = React.useState(true);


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

    const renderNotification = () => {
        sideMenus.forEach(({feature_id}) => {
            if(feature_id === commonTypes.MENU_NOTIFICATION){
               return notificationMenuElement(feature_id)
            }
        })
    }

    return (
        <div className={styles.TopMenuMobile}>
            <button className={styles.LobbyMenuButtonMobile}>
                {<MenuHamburger size={40} />}
                {/* {isContentList ? <Cross size={30} /> : <MenuHamburger size={40} />} */}
            </button>
            <button className={styles.LobbyLogoMobile}>
                {isLoadLogo === true ? renderLogo() : <ZinnoSpaceLobby width={40} height={40} />}
            </button>
            {     sideMenus.map(({feature_id}) => {
            if(feature_id !== commonTypes.MENU_NOTIFICATION)return null
            return notificationMenuElement(feature_id)
        })}
        </div>
    );
}

export default TopMenuMobile;
