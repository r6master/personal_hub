import React from 'react';
import { useSelector } from 'react-redux';
import { notifySendChat } from '../../socket';
import '../../Style/Space.css';
import SendButton from '../../../Common/Button/Send';
import ChatBox from './ChatBox';
import CrossButton from '../../../Common/Button/Cross';
import { checkTokenExpire } from '../../../../utils/auth';
import { decrypt } from '../../../../utils/cipher';
import axios from 'axios';

const url = 'https://backend.alli.ai/webapi/generative_answer';

const Chat = props => {
    const { spaceChat, onChatClose, onSetChatData } = props;
    const [chatText, setChatText] = React.useState('');
    const current_user = useSelector(state => state.current_user.data);
    const scrollRef = React.useRef();
    const dePrefix = '@zinnia';

    React.useEffect(() => {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [spaceChat]);

    const handleChangeText = event => {
        setChatText(event.target.value);
    };

    const handleSendMessage = async(event) => {
        try {
            //parse chatText and send to server if there is "@zinnia" prefix
            if (chatText === '' || chatText === null) return;

            if (chatText.startsWith(dePrefix)) {
                const query = chatText.replace(dePrefix, '');
                console.log(`request query to digital expert: ${query}`);

                let time = Date.now();
                //임시 메시지 출력
                let deMessage = 'zinnia is creating answers...';
                onSetChatData({
                    message: deMessage,
                    time,
                    sender: {
                        first_name: 'Zinnia',
                        last_name: 'Expert',
                        profile_url: 'zinnia',
                    },
                });
                setChatText('');

                //DE api key 요청
                const keyRequest = await axios.get('/api/digital_expert_key', await checkTokenExpire());
                const { is_success, result } = keyRequest.data;

                if (is_success) {
                    //api key 복호화
                    const key = decrypt(result.key);
                    
                    //api key로 digital expert에게 요청
                    //헤더 구성
                    const headers = {
                        'Content-Type': 'application/json',
                        'API-KEY': key,
                        'OWN-USER-ID': current_user.id,
                        // 'USER-EMAIL': current_user.email
                    };

                    const data = {
                        query,
                    };

                    const response = await axios.post(url, data, { headers });

                    console.log(`received digital expert response`);

                    deMessage = JSON.parse(response.data.answer).blocks.filter(block=>block.text.length > 0).map(block=>block.text).toString()
                    time = Date.now();
                    onSetChatData({
                        message: deMessage,
                        time,
                        sender: {
                            first_name: 'Zinnia',
                            last_name: 'Expert',
                            profile_url: 'zinnia',
                        },
                    });

                } else {
                    deMessage = 'failed to retrieve api key, please ask administrator';
                    time = Date.now();
                    onSetChatData({
                        message: deMessage,
                        time,
                        sender: {
                            first_name: 'Zinnia',
                            last_name: 'Expert',
                            profile_url: 'zinnia',
                        },
                    });
                }
                
                // const request = await axios.post('/api/digital_expert', {query}, await checkTokenExpire());

                // const { is_success, result } = request.data;
                // if (is_success) {
                //     try {
                //         deMessage = JSON.parse(result.text).blocks.filter(block=>block.text.length > 0).map(block=>block.text).toString()
                //         time = Date.now();
                //         onSetChatData({
                //             message: deMessage,
                //             time,
                //             sender: {
                //                 first_name: 'Zinnia',
                //                 last_name: 'Expert',
                //                 profile_url: 'zinnia',
                //             },
                //         });
                //     } catch(error) {
                //         console.log(error);
                //     }
                // } else {
                //     deMessage = 'failed to generate answer';
                //     time = Date.now();
                //     onSetChatData({
                //         message: deMessage,
                //         time,
                //         sender: {
                //             first_name: 'Zinnia',
                //             last_name: 'Expert',
                //             profile_url: 'zinnia',
                //         },
                //     });
                // }
            } else {
                //다른 사람에게 보내기
                const time = Date.now();
                onSetChatData({
                    message: chatText,
                    time,
                    sender: {
                        first_name: current_user.first_name,
                        last_name: current_user.last_name,
                        profile_url: current_user.profile_url,
                    },
                });
                notifySendChat(chatText, time);
                setChatText('');
            }
        } catch(error) {
            console.log(error);
        }
    };

    const handleKeyPress = e => {
        if (chatText === '' || chatText === null) return;

        if (e.key === 'Enter') {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <div className="SpaceChat">
            <div className="SpaceChatHeader">
                <CrossButton onClick={onChatClose} size={24} color="#B2B2B2" />
            </div>
            <div className="SpaceChatContainer" ref={scrollRef}>
                    {spaceChat?.messages.map(element => {
                        return (
                            <div key={`${current_user.id} ${element.time}`}>
                                <ChatBox messageInfo={element} />
                            </div>
                        );
                    })}
            </div>
            <div className="SendLayout">
                <div className="SendContainer">
                    <input
                        value={chatText}
                        placeholder={'Send message'}
                        onChange={handleChangeText}
                        onKeyPress={handleKeyPress}
                    ></input>
                    <SendButton size="2.375rem" onClick={handleSendMessage} />
                </div>
            </div>
        </div>
    );
};
export default Chat;
