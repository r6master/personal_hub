import React, { useEffect, useState } from 'react';
import styles from '../../Style/Space.module.css';
import ExitCircleButton from '../../../Common/Button/ExitCircle';
import { Stack } from '@mui/material';
import * as ColorTypes from '../../../Common/Style/ColorType';
import ChatBoxOther from './ChatBoxOther';
import ChatBoxMy from './ChatBoxMy';
import { useDispatch, useSelector } from 'react-redux';
import SendButton from '../../../Common/Button/Send';
import File from '../../../Common/Button/File';
import { chatSocket } from '../../socket';

const Chat = (props) => {
    const [chatType, setChatType] = React.useState('all');
    const [chatText, setChatText] = React.useState('');
    const spaces = useSelector(state => state.spaces);
    const current_user = useSelector(state => state.current_user);

    const handleChangeChatType = prop => event => {
        setChatType(prop);
    };

    const handleChangeText = event => {
        setChatText(event.target.value);
    };

    const handleSendMessage = event => {
        chatSocket(chatText, current_user.data.id);
        setChatText('');
    };

    const handleClose = () => {
        setChatText('');
        props.onClose();
    };

    return (
        <aside className={styles.ChatLayout}>
            <Stack direction="column" justifyContent="center" alignItems="center" spacing={1}>
                <article className={styles.ExitButton}>
                    <ExitCircleButton
                        onClick={handleClose}
                        BGColor={ColorTypes.C_3E7BFA}
                        iconColor={ColorTypes.C_000000}
                    />
                </article>
                <div className={styles.ToggleButtonLayout}>
                    <button
                        className={
                            chatType === 'all' ? styles.ToggleButtonOn : styles.ToggleButtonOff
                        }
                        onClick={handleChangeChatType('all')}
                    >
                        전체
                    </button>
                    <button
                        className={
                            chatType === 'file' ? styles.ToggleButtonOn : styles.ToggleButtonOff
                        }
                        onClick={handleChangeChatType('file')}
                    >
                        파일
                    </button>
                </div>
                <Stack
                    className={styles.SendChatLayout}
                    direction="row"
                    justifyContent="center"
                    alignItems="center"
                    spacing={1}
                >
                    <input
                        className={styles.SendChat}
                        onChange={handleChangeText}
                        value={chatText}
                    ></input>
                    {chatType === 'all' ? (
                        <SendButton onClick={handleSendMessage} />
                    ) : (
                        <File onClick={() => {}} />
                    )}
                </Stack>
                <div className={styles.ChatBox}>
                    {spaces.space_chat.map(element => {
                        if (current_user.data.id === element.user_id) {
                            return (
                                <div className={styles.ChatContainerMy}>
                                    <ChatBoxMy
                                        profile_color={element.profile_color}
                                        profile_url={element.profile_url}
                                        profile_name={element.profile_name}
                                        message={element.message}
                                    />
                                </div>
                            );
                        }
                        return (
                            <div className={styles.ChatContainerOther}>
                                <ChatBoxOther
                                    profile_color={element.profile_color}
                                    profile_url={element.profile_url}
                                    profile_name={element.profile_name}
                                    message={element.message}
                                />
                            </div>
                        );
                    })}
                </div>
            </Stack>
        </aside>
    );
};
export default Chat;
