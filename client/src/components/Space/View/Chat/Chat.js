import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector, connect } from 'react-redux';
import { chatSocket } from '../../socket';
import '../../Style/Space.css';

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
        <div className='SpaceChat'>
            <div class='TitleContainer'></div>
            <div class='ContentsContainer'></div>
            <div class='SendContainer'></div>
        </div>
    );
};
export default Chat;
