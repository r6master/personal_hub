import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';
import { confirmSpaceChat, resetSpace, resetStream } from '../../../actions';
import { Avatar, Badge, IconButton, InputBase } from '@mui/material';
import { useParams, useHistory } from 'react-router-dom';
import '../Style/Space.css';
import CloudIcon from '../../Common/Icon/Cloud';
import * as ColorTypes from '../../Common/Style/ColorType';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import CopyButton from '../../Common/Button/Copy';
import BaseFrameButton from '../../Common/Button/BaseFrame';
import SoundButton from '../../Common/Button/Sound';
import MicButton from '../../Common/Button/Mic';
import AddUsersButton from '../../Common/Button/AddUsers';
import ChatButton from '../../Common/Button/Chat';
import MasterBadge from '../../Common/ETC/MasterBadge';
import { subscribeSocket, unsubscribeSocket, joinSocket, chatSocket } from '../socket';
import Chat from './Chat/Chat';
import MembersModal from './Memebers/MembersModal';

const Space = props => {
    const dispatch = useDispatch();
    const history = useHistory();
    const { address, user_id } = useParams();
    const space = useSelector(state => state.spaces.space);
    const spaceChat = useSelector(state => state.spaces.space_chat);
    const currentUser = useSelector(state => state.current_user);
    const [isChat, setIsChat] = React.useState(false);

    useEffect(async () => {
        if (address === null) {
            history.push(`/space/lobby`);
        }
        joinSpace(address, user_id);
        return () => {
            unsubscribeSocket();
            dispatch(resetSpace());
        };
    }, [dispatch]);

    const joinSpace = async (address, user_id) => {
        const request = await axios.put(
            '/api/space_join',
            { address: address, password: null },
            authorizeRequest(),
        );
        const { is_success, space_id } = request.data;
        if (is_success) {
            subscribeSocket(dispatch);
            joinSocket(space_id, user_id);
        } else {
            history.push(`/space/lobby`);
        }
    };

    const renderingAvatar = () => {
        if (!space.users) return;

        const result = [];
        for (let i = 0; i < space.users.length; i++) {
            let tempAvatar = null;
            if (space.users[i].profile_url === null) {
                tempAvatar = (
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

            if (space.users[i].has_control) {
                tempAvatar = (
                    <MasterBadge
                        positionVertical="bottom"
                        positionHorizontal="right"
                        component={tempAvatar}
                    />
                );
            }

            tempAvatar = <div className="Avatar">{tempAvatar}</div>;

            result.push(tempAvatar);
        }
        return result;
    };

    const handleChatClick = isChat => {
        setIsChat(isChat);
    };

    return (
        <div className="SpaceContainer">
            {space !== {} && (
                <div className="TopBarContainer">
                    <button id="ContentsButton">
                        <CloudIcon color={ColorTypes.MAINBLUE} size={18} />
                        <label>Contents</label>
                    </button>
                    <div className="SpaceInfoLayout">
                        <div className="SpaceTitle">
                            <label>{space.title}</label>
                            <CopyToClipboard
                                // text={`${window.location.href.split('=')[0]}=${
                                //     spaces.space.address
                                // }`}
                                text={space.address}
                            >
                                <CopyButton
                                    onClick={() => {
                                        return;
                                    }}
                                />
                            </CopyToClipboard>
                        </div>
                        <label>{space.users && space.users.length} Participants</label>
                    </div>
                    <div className="AvatarList">
                        {renderingAvatar()}

                        <div className="Avatar">
                            <AddUsersButton
                                BGColor={ColorTypes.WHITE}
                                borderColor={ColorTypes.WHITE_GRAY}
                                iconColor={ColorTypes.ICON_GRAY}
                            />
                        </div>
                    </div>
                    <div className="ButtonLayout">
                        <div className="SoundContainer">
                            <SoundButton
                                BGColor={ColorTypes.ICON_BORDER_GRAY}
                                iconColor={ColorTypes.ICON_GRAY}
                            />
                        </div>
                        <div className="MicContainer">
                            <MicButton
                                BGColor={ColorTypes.ICON_BORDER_GRAY}
                                iconColor={ColorTypes.ICON_GRAY}
                            />
                        </div>
                        <div className="ExitContainer">
                            <BaseFrameButton
                                onClick={null}
                                icon={null}
                                isOutlined={false}
                                isLoading={false}
                                width="3.688rem"
                                height="1.875rem"
                                baseColor={ColorTypes.RED}
                                title="End"
                            />
                        </div>
                    </div>
                </div>
            )}
            <div className="ContentsContainer">
                <img src="/icon/EmptySpace.png" />
                <div className="ChatContainer">
                    <div className={isChat ? 'activeChatButton' : 'ChatButton'}>
                        <ChatButton isNew={spaceChat.isNew} onConfirmMessage={()=>dispatch(confirmSpaceChat())} onClick={handleChatClick} />
                    </div>
                    {isChat && <Chat participantsCount={space.users ? space.users.length : 0} />}
                </div>
            </div>
            <MembersModal isOpen={true} users={space.users} companyID={currentUser.data.company_id} />
        </div>
    );
};

export default Space;
