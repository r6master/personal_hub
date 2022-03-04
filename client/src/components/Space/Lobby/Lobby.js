import React, { useEffect, useState, useRef, useCallback } from 'react';
import '../Style/Spaces.css';
import Spaces from '../Spaces/Spaces';
import TopMenu from './TopMenu';

const Lobby = () => {
    const menu = [
        { type: 'spaces', name: 'Spaces' },
        { type: 'community', name: 'Community' },
        { type: 'tbd', name: 'TBD' },
    ];

    const [activateMenu, setActivateMenu] = useState(menu[0].type);

    const handleMenuClick = (menu) =>{
        setActivateMenu(menu);
    }

    return (
        <div className="LobbyLayout">
            <TopMenu menu={menu} onClick={handleMenuClick} activateMenu={activateMenu}/>
            {activateMenu === menu[0].type && <Spaces />}
        </div>
    );
};

export default Lobby;
