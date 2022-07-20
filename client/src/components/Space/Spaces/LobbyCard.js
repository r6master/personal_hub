import React, { useEffect } from 'react';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import { useDispatch } from 'react-redux';
import '../Style/Spaces.css';
import LockRoundIcon from '../../Common/Icon/LockRound';
import InvitationIcon from '../../Common/Icon/Invitation';
import * as ColorTypes from '../../Common/Style/ColorType';
import { Avatar, AvatarGroup } from '@mui/material';
import { setSpaceData } from '../../../actions';
import MasterBadge from '../../Common/ETC/MasterBadge';
import MoreOption from '../../Common/Button/MoreOption';

const LobbyCard = props => {
    const { space, onRefresh, onClick, isInvited } = props;
    const dispatch = useDispatch();
    const [isMoreOption, setIsMoreOption] = React.useState(false);

    useEffect(() => {
        // returned function will be called on component unmount
        return () => {};
    }, []);

    const handleClick = () => {
        onClick();
        dispatch(setSpaceData(space));
    };

    const renderingAvatar = () => {
        if (!space.users) return;

        try {
            const result = [];
            for (let i = 0; i < space.users.length; i++) {
                let tempAvatar = null;
                if (i === 4) {
                    tempAvatar = (
                        <Avatar
                            alt={'more'}
                            sx={{
                                width: '32px',
                                height: '32px',
                                fontSize: '12px',
                                bgcolor: '#9DBDCC',
                            }}
                        >
                            ...
                        </Avatar>
                    );
                    tempAvatar = (
                        <div key={space.users[i].user_id} className="Avatar">
                            {tempAvatar}
                        </div>
                    );

                    result.push(tempAvatar);
                    break;
                }
                if (space.users[i].profile_url === null) {
                    tempAvatar = (
                        <Avatar
                            alt={space.users[i].first_name[0] + space.users[i].last_name[0]}
                            sx={{
                                width: '32px',
                                height: '32px',
                                fontSize: '12px',
                                bgcolor: space.users[i].profile_color,
                            }}
                        >
                            {space.users[i].first_name[0].toUpperCase()}
                            {space.users[i].last_name[0].toUpperCase()}
                        </Avatar>
                    );
                } else {
                    tempAvatar = (
                        <Avatar
                            alt={space.users[i].first_name[0] + space.users[i].last_name[0]}
                            src={space.users[i].profile_url}
                            sx={{
                                width: '32px',
                                height: '32px',
                            }}
                        />
                    );
                }

                if (space.users[i].has_control) {
                    tempAvatar = (
                        <MasterBadge
                            positionVertical="bottom"
                            positionHorizontal="right"
                            component={tempAvatar}
                        />
                    );
                }

                tempAvatar = (
                    <div key={space.users[i].user_id} className="Avatar">
                        {tempAvatar}
                    </div>
                );

                result.push(tempAvatar);
            }
            return result;
        } catch (e) {}
    };

    const handleMoreOptionOpenClick = value => {
        setIsMoreOption(value);
    };

    const handleOpenSpaceInfo = () => {
        handleClick();
        setIsMoreOption(false);
    };

    const handleDeleteSpace = async () => {
        const request = await axios.put(
            `/api/space_quit?space_id=${space.id}`,
            { space_id: space.id },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;
        if (is_success) {
            onRefresh();
        }
        setIsMoreOption(false);
    };

    const renderMoreOption = () => {
        return (
            <>
                <a
                    key="Detail"
                    data-value="Detail"
                    id="Detail"
                    style={{
                        color: '#3E7BFA',
                    }}
                    onClick={handleOpenSpaceInfo}
                >
                    Detail
                </a>
                <a
                    key="Delete"
                    data-value="Delete"
                    id="Delete"
                    style={{
                        color: 'red',
                    }}
                    onClick={handleDeleteSpace}
                >
                    Delete
                </a>
            </>
        );
    };

    const handleFilterOpenClick = () => {
        let result = isMoreOption;
        if (isMoreOption) result = false;
        else result = true;
        setIsMoreOption(result);

        if (handleMoreOptionOpenClick !== undefined) handleMoreOptionOpenClick(result);
    };

    return (
        <div className="SpaceCardContainer">
            <button className="SpaceCardButton" onClick={handleClick}>
                {space !== null && <img alt="space-thumbnail" src={space.thumbnail_url}></img>}
                <div className="LockIcon">
                    {!space.is_public && (
                        <LockRoundIcon
                            bgColor={ColorTypes.WHITE}
                            color={ColorTypes.DARKGRAY}
                            size={28}
                        />
                    )}
                </div>
                <div className="InvitationContainer">
                    {isInvited && (
                        <button className="InvitationButton">
                            <InvitationIcon color={ColorTypes.WHITE} size={18} />
                            <label>Invited</label>
                        </button>
                    )}
                </div>
                <div className="SpaceSummary">
                    <label className="SpaceTitle SmallTitle">{space.title}</label>
                    <label className="SpaceOwner DropdownButtonText">
                        @{`${space.first_name} ${space.last_name}`}
                    </label>
                    <AvatarGroup max={4} className="SpaceUsers">
                        {renderingAvatar()}
                    </AvatarGroup>
                </div>
            </button>
            <div className="MoreOption">
                <MoreOption isOpenOption={isMoreOption} onClick={handleFilterOpenClick} />
                <div
                    className={isMoreOption ? 'OptionDropDown' : 'OptionDropDownNone'}
                    style={{
                        left: '3.1869999999999976rem',
                        top: '-1.0999999999999996rem',
                    }}
                >
                    <div className="DropBox" onMouseLeave={handleFilterOpenClick}>
                        {renderMoreOption()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LobbyCard;
