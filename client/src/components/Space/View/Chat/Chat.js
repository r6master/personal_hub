import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector, connect } from 'react-redux';
import { chatSocket } from '../../socket';
import '../../Style/Space.css';
import SendButton from '../../../Common/Button/Send';
import * as ColorTypes from '../../../Common/Style/ColorType';
import ChatBoxOther from './ChatBoxOther';
import ChatBoxMy from './ChatBoxMy';
import { resetSpaceChat, confirmSpaceChat } from '../../../../actions';

const Chat = props => {
    const dispatch = useDispatch();
    const [chatType, setChatType] = React.useState('all');
    const [chatText, setChatText] = React.useState('');
    const spaceChat = useSelector(state => state.spaces.space_chat);
    const current_user = useSelector(state => state.current_user);

    useEffect(() => {
        return () => {
            dispatch(resetSpaceChat());
        };
    }, [dispatch]);

    const handleChangeText = event => {
        setChatText(event.target.value);
    };

    const handleSendMessage = event => {
        chatSocket(chatText, current_user.data.id);
        setChatText('');
    };

    const handleKeyPress = e => {
        if (chatText === '' || chatText === null) return;

        if (e.key === 'Enter') {
            chatSocket(chatText, current_user.data.id);
            setChatText('');
        }
    };

    return (
        <div className="SpaceChat">
            <div className="TitleContainer">
                <label>Space </label>
                <label id="ParticipantsCount">{props.participantsCount}</label>
            </div>
            <div className="ContentsContainer">
                {spaceChat.messages.map(element => {
                    if (current_user.data.id === element.user_id) {
                        return (
                            <div className="ChatContainerMy">
                                <ChatBoxMy message={element.message} />
                            </div>
                        );
                    }
                    return (
                        <div className="ChatContainerOther">
                            <ChatBoxOther user_name={element.user_name} message={element.message} />
                        </div>
                    );
                })}
            </div>
            <div className="SendLayout">
                <div className="SendContainer">
                    <input
                        value={chatText}
                        onChange={handleChangeText}
                        onKeyPress={handleKeyPress}
                    ></input>
                    <SendButton
                        size="2.375rem"
                        BGColor={ColorTypes.MAINBLUE}
                        onClick={handleSendMessage}
                    />
                </div>
            </div>
        </div>
    );
};
export default Chat;
