import * as React from 'react';
import * as ColorTypes from '../../Common/Style/ColorType';
import BaseFrame from '../../Common/Modal/BaseFrame';
import WarningCircleIcon from '../../Common/Icon/WarningCircle';
import { Avatar, AvatarGroup, colors, Stack } from '@mui/material';
import LockRoundIcon from '../../Common/Icon/LockRound';
import { useHistory } from 'react-router-dom';

const InfoModal = props => {
    const { isOpen, space, onClose, currentUser } = props;
    const history = useHistory();

    const handleClick = () => {
        history.push(`/space/view/address=${space.address}&user_id=${currentUser}`);
    };

    const renderingUser = () => {
        const result = [];
        for (let i = 0; i < space.users.length; i++) {
            if (i > 5) break;

            if (i > 4) {
                return (
                    <Avatar
                        alt={space.users.length - i}
                        sx={{
                            width: '32px',
                            height: '32px',
                            'font-size': '12px',
                        }}
                    >
                        +{space.users.length - i}
                    </Avatar>
                );
            }

            if (space.users[i].profile_url === null) {
                return (
                    <Avatar
                        alt={space.users[i].first_name[0] + space.users[i].last_name[0]}
                        sx={{
                            width: '32px',
                            height: '32px',
                            'font-size': '12px',
                            bgcolor: space.users[0].profile_color,
                        }}
                    >
                        {space.users[i].first_name[0].toUpperCase()}
                        {space.users[i].last_name[0].toUpperCase()}
                    </Avatar>
                );
            }
            return (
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
        return result;
    };

    const renderContents = (
        <div className="SpaceInfo">
            <div className="TopContent">
                <div>
                    <label id="title">{space.title}</label>
                    <label id="description">{space.description}</label>
                </div>
                <div id="RightContent">
                    <label>Participant:</label>
                    <div id="IconContent">
                        <AvatarGroup>{space.user && renderingUser()}</AvatarGroup>
                        {!space.is_public &&<div id="LockIcon">
                             
                                <LockRoundIcon
                                    bgColor={ColorTypes.WHITE}
                                    color={ColorTypes.DARKGRAY}
                                    size={28}
                                />
                            
                        </div>}
                    </div>
                </div>
            </div>
            <div className="BottomContent">
                <label>Creator:{`${space.first_name} ${space.last_name}`}</label>
                <label>Create Date:{space.time_create}</label>
                <label>Space Code:{space.address}</label>
            </div>
            <div className="JoinLayout">
                <button id="JoinButton" onClick={handleClick}>
                    <label>Join</label>
                </button>
            </div>
        </div>
    );

    return (
        <BaseFrame
            icon={<WarningCircleIcon color={ColorTypes.MAINBLUE} size={34} />}
            title="Space Info"
            contents={renderContents}
            isOpen={isOpen}
            onClick={onClose}
            width='43.125rem'
            height='33.875rem'
        />
    );
};

export default InfoModal;
