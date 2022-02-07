import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styles from '../Style/Space.module.css';
import SearchBox from './SearchBox';
import '../Style/Lobby.css';
import LockRoundIcon from '../../Common/Icon/LockRound';
import InvitationCircleIcon from '../../Common/Icon/InvitationCircle';
import * as ColorTypes from '../../Common/Style/ColorType';
import { Avatar, AvatarGroup, Stack } from '@mui/material';
const LobbyCard = () => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);

    useEffect(() => {
        // returned function will be called on component unmount
        return () => {};
    }, []);

    return (
        <button className="SpaceCardContainer">
            <img></img>
            <div className="LockIcon">
                <LockRoundIcon bgColor={ColorTypes.WHITE} color={ColorTypes.DARKGRAY} size={28} />
            </div>
            <div className="InvitationIcon">
                <InvitationCircleIcon
                    bgColor={ColorTypes.MAINBLUE}
                    color={ColorTypes.WHITE}
                    size={34}
                />
            </div>
            <div className='SpaceSummary'>
                <label className="SpaceTitle">UHP3 Maintenance</label>
                <label className="SpaceOwner">@htt101</label>
                <AvatarGroup className="SpaceUsers">
                    <Avatar
                        alt={'AA'}
                        sx={{
                            width: '32px',
                            height: '32px',
                        }}
                    >
                        AA
                    </Avatar>
                    <Avatar
                        alt={'BB'}
                        sx={{
                            width: '32px',
                            height: '32px',
                        }}
                    >
                        BB
                    </Avatar>
                    <Avatar
                        alt={'CC'}
                        sx={{
                            width: '32px',
                            height: '32px',
                        }}
                    >
                        CC
                    </Avatar>
                    <Avatar
                        alt={'DD'}
                        sx={{
                            width: '32px',
                            height: '32px',
                        }}
                    >
                        DD
                    </Avatar>
                    <Avatar
                        alt={'...'}
                        sx={{
                            width: '32px',
                            height: '32px',
                        }}
                    >
                        ...
                    </Avatar>
                </AvatarGroup>
            </div>
        </button>
    );
};

export default LobbyCard;
