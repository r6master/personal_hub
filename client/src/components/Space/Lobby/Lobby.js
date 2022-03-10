import React, { useEffect, useState, useRef, useCallback } from 'react';
import '../Style/Spaces.css';
import Spaces from '../Spaces/Spaces';
import TopMenu from './TopMenu';
import PageLoading from '../../Common/ETC/PageLoading';

const Lobby = () => {
    const menu = [
        { type: 'spaces', name: 'Spaces' },
        { type: 'community', name: 'Community' },
        { type: 'tbd', name: 'TBD' },
    ];

    const [activateMenu, setActivateMenu] = useState(menu[0].type);
    const [isLoading, setIsLoading] = useState(false);

    const handleMenuClick = menu => {
        setActivateMenu(menu);
    };

    const handlePageLoad = menu => {
        let result = isLoading;
        if(isLoading){
            result = false;
        }
        else{
            result = true;
        }
        setIsLoading(result);
    };

    return (
        <>
            <div className="LobbyMainLayout">
                <div className="LobbyLayout">
                    <TopMenu menu={menu} onClick={handleMenuClick} activateMenu={activateMenu} />
                    <div className="dataLayout">{activateMenu === menu[0].type && <Spaces onLoad={handlePageLoad}/>}</div>
                </div>
            </div>
            {isLoading && <PageLoading  />}
        </>
    );
};

export default Lobby;
