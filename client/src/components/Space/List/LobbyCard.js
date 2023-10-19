import * as React from 'react';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import { useDispatch, useSelector } from 'react-redux';
import '../Style/Spaces.css';
import LockRoundIcon from '../../Common/Icon/LockRound';
import InvitationIcon from '../../Common/Icon/Invitation';
import * as ColorTypes from '../../Common/Style/ColorType';
import { Avatar, AvatarGroup } from '@mui/material';
import UserAvatar from '../../Common/ETC/UserAvatar';
import MoreOption from '../../Common/Button/MoreOption';
import {
    subscribeHubSocket,
    unsubscribeHubSocket,
    nofityCloseSpace,
} from '../socket';

const LobbyCard = props => {
    const dispatch = useDispatch();
    const { space, onRefresh, onClick, isInvited } = props;
    const [isMoreOption, setIsMoreOption] = React.useState(false);
    const currentUser = useSelector(state => state.current_user);

    const handleClick = () => {
        onClick();
    };

    const renderAvatar = () => {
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
                tempAvatar = <UserAvatar user={space.users[i]} />;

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
            subscribeHubSocket(dispatch, null, false);
            onRefresh();
        }
        setIsMoreOption(false);
    };

    const renderMoreOption = () => {
        let result = [];
        result.push(
            <input
                key="Detail"
                data-value="Detail"
                id="Detail"
                style={{
                    color: '#3E7BFA',
                }}
                onClick={handleOpenSpaceInfo}
            >
                Detail
            </input>,
        );

        if (
            currentUser.data.is_system_admin ||
            currentUser.data.is_company_admin ||
            space.creator_id === currentUser.data.id
        )
            result.push(
                <input
                    key="Delete"
                    data-value="Delete"
                    id="Delete"
                    style={{
                        color: 'red',
                    }}
                    onClick={handleDeleteSpace}
                >
                    Delete
                </input>,
            );
        return result;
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
                        {renderAvatar()}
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
                    <div className="DropBox">
                        {/* <div className="DropBox" onMouseLeave={handleFilterOpenClick}> */}
                        {renderMoreOption()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LobbyCard;
