import React from 'react';
import ZinnoSpaceLobby from '../../Common/Icon/ZinnoSpaceLobby';
import { useSelector } from 'react-redux';
import UserAvatar from '../../Common/ETC/UserAvatar';
import '../Style/Lobby.css';
import { extractMenuByID, extractMenuByNames } from '../../../utils/auth';
import { useEffect } from 'react';
import { Alarm } from '@mui/icons-material';

const TopMenu = props => {
    const { menu, onClick, activateMenu } = props;

    const current_user = useSelector(state => state.current_user);
    const level1Menus = useSelector(state => state.current_user.data.menu?.level_1_menus);
    const level2Menus = useSelector(state => state.current_user.data.menu?.level_2_menus);
    const level3Menus = useSelector(state => state.current_user.data.menu?.level_3_menus);

    const userToolMenus = extractMenuByNames(level1Menus, ['Setting', 'Notification', 'My']);

    useEffect(() => {
        console.log(userToolMenus);
    }, [userToolMenus]);

    const handleMenuClick = e => {
        onClick(e.target.value);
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
                            <div
                                key={feature_id}
                                // className={styles.SVGIconContainer}
                                // onClick={this.toggleDrawer}
                            >
                                <Alarm />
                            </div>
                        );
                    }
                })}
                <div className="UserData">
                    <UserAvatar user={current_user.data} />
                    {/* <label className="Body16">
                        {current_user.data.first_name + ' ' + current_user.data.last_name}
                    </label> */}
                </div>
            </div>
        </div>
    );
};
export default TopMenu;
