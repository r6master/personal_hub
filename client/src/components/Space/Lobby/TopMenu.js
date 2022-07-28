import React from 'react';
import ZinnoSpaceLobby from '../../Common/Icon/ZinnoSpaceLobby';
import { useSelector } from 'react-redux';
import UserAvatar from '../../Common/ETC/UserAvatar';
import '../Style/Lobby.css';

const TopMenu = props => {
    const { menu, onClick, activateMenu } = props;

    const current_user = useSelector(state => state.current_user);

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
                <div className="UserData">
                    <UserAvatar user={current_user.data} />
                    <label className="Body16">
                        {current_user.data.first_name + ' ' + current_user.data.last_name}
                    </label>
                </div>
            </div>
        </div>
    );
};
export default TopMenu;
