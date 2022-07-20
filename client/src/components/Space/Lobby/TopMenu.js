import React from 'react';
import '../Style/Lobby.css';
import ZinnoSpaceLobby from '../../Common/Icon/ZinnoSpaceLobby';
import SettingButton from '../../Common/Button/Setting';
import AlarmButton from '../../Common/Button/Alarm';
import * as ColorTypes from '../../Common/Style/ColorType';
import { Avatar } from '@mui/material';
import { useSelector } from 'react-redux';
import SearchBox from '../../Common/ETC/SearchBox';

const TopMenu = props => {
    const {
        menu,
        onClick,
        activateMenu,
        onSearchList,
        searchList,
        searchKeyword,
        onChangeKeyword,
        onSearch,
        detailSearchComponent,
        isDetailSearchWindow,
        onDetailSearchCancel
    } = props;

    const current_user = useSelector(state => state.current_user);

    const handleMenuClick = e => {
        onClick(e.target.value);
    };

    const renderingAvatar = data => {
        try {
            let tempAvatar = null;
            if (data.profile_url === null) {
                tempAvatar = (
                    <Avatar
                        alt={data.first_name[0] + data.last_name[0]}
                        sx={{
                            width: '32px',
                            height: '32px',
                            fontSize: '12px',
                            bgcolor: data.profile_color,
                        }}
                    >
                        {data.first_name[0].toUpperCase()}
                        {data.last_name[0].toUpperCase()}
                    </Avatar>
                );
            } else {
                tempAvatar = (
                    <Avatar
                        alt={data.first_name[0] + data.last_name[0]}
                        src={data.profile_url}
                        sx={{
                            width: '32px',
                            height: '32px',
                        }}
                    />
                );
            }
            return tempAvatar;
        } catch (e) {}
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
            <div className="Search">
                <SearchBox
                    width="21.54rem"
                    height="2.5rem"
                    searchType={activateMenu}
                    onKeyPress={onSearch}
                    onDetailSearchClick={null}
                    onSearchList={onSearchList}
                    searchList={searchList}
                    keyword={searchKeyword}
                    onChangeKeyword={onChangeKeyword}
                    isDetailSearchOption={true}
                    detailSearchComponent={detailSearchComponent}
                    isDetailSearchWindow={isDetailSearchWindow}
                    onDetailSearchCancel={onDetailSearchCancel}
                    dropBoxTopPosition='3.625rem'
                />
            </div>

            <div className="UserTool">
                <SettingButton size={24} color={ColorTypes.SETTING_GRAY} />
                <AlarmButton isNew={true} size={24} color={ColorTypes.SETTING_GRAY} />
                <div className="UserData">
                    {renderingAvatar(current_user.data)}
                    <label className="DropdownButtonText">
                        {current_user.data.first_name + ' ' + current_user.data.last_name}
                    </label>
                </div>
            </div>
        </div>
    );
};
export default TopMenu;
