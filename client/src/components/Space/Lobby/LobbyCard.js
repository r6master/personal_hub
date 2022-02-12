import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import '../Style/Lobby.css';
import LockRoundIcon from '../../Common/Icon/LockRound';
import InvitationCircleIcon from '../../Common/Icon/InvitationCircle';
import * as ColorTypes from '../../Common/Style/ColorType';
import { Avatar, AvatarGroup, Stack } from '@mui/material';
import { setSpaceData } from '../../../actions';

const LobbyCard = props => {
    const { space, onClick } = props;
    const dispatch = useDispatch();

    useEffect(() => {
        // returned function will be called on component unmount
        return () => {};
    }, []);

    const handleClick = () => {
        onClick();
        dispatch(setSpaceData(space));
    };

    const renderingUser = () => {
        if (!space.users) return;

        const result = [];
        for (let i = 0; i < space.users.length; i++) {
            if (i > 5) break;

            if (i > 4) {
                return (
                    <Avatar
                        alt={'...'}
                        sx={{
                            width: '32px',
                            height: '32px',
                            'font-size': '12px',
                        }}
                    >
                        ...
                    </Avatar>
                );
            }

            if (space.users[i].profile_url === null) {
                result.push(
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
                    </Avatar>,
                );
            }
            result.push(
                <Avatar
                    alt={space.users[i].first_name[0] + space.users[i].last_name[0]}
                    src={space.users[i].profile_url}
                    sx={{
                        width: '32px',
                        height: '32px',
                    }}
                />,
            );
        }
        return result;
    };

    return (
        <button className="SpaceCardContainer" onClick={handleClick}>
            {space !== null && <img src={space.thumbnail_url}></img>}
            <div className="LockIcon">
                {!space.is_public && (
                    <LockRoundIcon
                        bgColor={ColorTypes.WHITE}
                        color={ColorTypes.DARKGRAY}
                        size={28}
                    />
                )}
            </div>
            <div className="InvitationIcon">
                <InvitationCircleIcon
                    bgColor={ColorTypes.MAINBLUE}
                    color={ColorTypes.WHITE}
                    size={34}
                />
            </div>
            <div className="SpaceSummary">
                <label className="SpaceTitle">{space.title}</label>
                <label className="SpaceOwner">@{`${space.first_name} ${space.last_name}`}</label>
                <AvatarGroup max={4} className="SpaceUsers">{renderingUser()}</AvatarGroup>
            </div>
        </button>
    );
};

export default LobbyCard;
