import React from 'react';
import styles from '../Styles/TopMenuResponsive.module.css';
import { useSelector } from 'react-redux';
import UserAvatar from '../../Common/Info/UserAvatar';
import { useHistory } from 'react-router-dom';
import { setRefreshToken, setToken } from '../../../utils/auth';
import axios from 'axios';

function SideMenu({ onCloseMenu, onQrMenuOpen }) {
    const history = useHistory();

    const mainMenus = useSelector(state => state.current_user.data.menu?.main_menus);
    const currentUser = useSelector(state => state.current_user.data);

    const handleMenuClick = url => {
        onCloseMenu();
        history.push(url);
    };

    const handleProfileClick = () => {
        onCloseMenu();
        history.push('/profile/info');
    };

    const handleUsageClick = () => {
        onCloseMenu();
        history.push('/profile/usage');
    };

    const handleLogoutClick = async () => {
        setToken('');
        setRefreshToken('');
        window.location.href = '/';
        await axios.put('/api/logout', { id: currentUser.id, email: currentUser.email });
    };

    return (
        <div className={styles.SideMenuContainerMobile}>
            <div className={styles.MainMenuMobile}>
                <div className="Title2">Menu</div>
                <ul>
                    {mainMenus.map(element => {
                        return (
                            <li
                                key={element.feature_id}
                                className={`ButtonText1 ${styles.SideMenuButton}`}
                                onClick={()=> {handleMenuClick(element.url)}}
                            >
                                {element.feature_name}
                            </li>
                        );
                    })}
                </ul>
            </div>
            <div className={styles.UserMenuMobile}>
                <hr />
                <div className="Title2">User</div>
                <div className={`${styles.ProfileIconMobile} ButtonText2`}>
                    {currentUser.id && (
                        <div>
                            <UserAvatar
                                user={{
                                    first_name: currentUser.first_name,
                                    last_name: currentUser.last_name,
                                    profile_url: currentUser.profile_url,
                                }}
                                size={40}
                                isAvatarTooltip={false}
                            />
                        </div>
                    )}
                    <span
                        style={{ marginBottom: '1px', color: '#4C4C4C' }}
                    >{`${currentUser.first_name} ${currentUser.last_name}`}</span>
                </div>
                <ul className={styles.UserMenuList}>
                    <li
                        className={`ButtonText1 ${styles.SideMenuButton}`}
                        onClick={handleProfileClick}
                    >
                        Profile
                    </li>
                    <li className={`ButtonText1 ${styles.SideMenuButton}`} onClick={onQrMenuOpen}>
                        QR Code
                    </li>
                    <li
                        className={`ButtonText1 ${styles.SideMenuButton}`}
                        onClick={handleUsageClick}
                    >
                        Usage
                    </li>
                    <li
                        className={`ButtonText1 ${styles.SideMenuButton}`}
                        onClick={handleLogoutClick}
                    >
                        <div style={{ color: '#FF6565' }}>Log Out</div>
                    </li>
                </ul>
            </div>
        </div>
    );
}

export default SideMenu;
