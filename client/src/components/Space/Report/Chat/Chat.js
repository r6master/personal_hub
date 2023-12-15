import React from 'react';
import { useSelector } from 'react-redux';
import { notifySendChat } from '../../socket';
import '../../Style/Space.css';
import SendButton from '../../../Common/Button/Send';
import ChatBox from './ChatBox';
import CrossButton from '../../../Common/Button/Cross';
import { decrypt } from '../../../../utils/cipher';
import axios from 'axios';

const Chat = props => {
    const { spaceChat, onChatClose, onSetChatData } = props;
    const [chatText, setChatText] = React.useState('');
    const [isAnswering, setIsAnswering] = React.useState(false);
    const current_user = useSelector(state => state.current_user.data);
    const scrollRef = React.useRef();
    const dePrefix = '@zinnia';
    const zinniaAnsweringMessage = 'zinnia is creating answers...'
    const zinniaInfo = {
        first_name: 'Zinnia',
        last_name: 'Expert',
        profile_url: 'zinnia',
    };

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

            if (current_user.digital_expert.is_available && chatText.startsWith(dePrefix)) {
                const query = chatText.replace(dePrefix, '(to digital expert)');
                console.log(`request query to digital expert: ${query}`);

                let time = Date.now();
                //임시 메시지 출력
                let deMessage ;

                onSetChatData({
                    message: query,
                    time,
                    sender: {
                        first_name: current_user.first_name,
                        last_name: current_user.last_name,
                        profile_url: current_user.profile_url,
                        id: current_user.id
                    },
                });

                deMessage = 'Let me prepare the answer for you...';
                time = Date.now();

                onSetChatData({
                    message: deMessage,
                    time,
                    sender: zinniaInfo,
                });
  
                setChatText('');
                setIsAnswering(true);

                //api key 복호화
                const api_key = decrypt(current_user.digital_expert.api_key);
                
                //api key로 digital expert에게 요청
                //헤더 구성
                const headers = {
                    'Content-Type': 'application/json',
                    'API-KEY': api_key,
                    'OWN-USER-ID': current_user.id,
                    // 'USER-EMAIL': current_user.email
                };

                const data = {
                    query,
                };

                const response = await axios.post(current_user.digital_expert.api_address, data, { headers });

                console.log(`received digital expert response`);
                const answer = JSON.parse(response.data.answer);
                // make a logic to create a text from answer={blocks:[], entityMap:[]} and if there is entityMap corresponding to block then add hyper link

                const textAnswers = answer.blocks.map((block, index) => {
                    if(block.text.length > 0) {
                        return block.text;
                    } else {
                        return null;
                    }
                });

                let links = [];
                Object.keys(answer.entityMap).forEach((key) => {
                    if (answer.entityMap[key].type === 'LINK' && answer.entityMap[key].data?.url?.length > 0) {
                        links.push(answer.entityMap[key].data.url);
                    }
                });

                
                if(textAnswers.length === 0 || (textAnswers.length === 1 && textAnswers[0] === null)) {
                    deMessage = 'Sorry, I couldn\'t find any trained document that matches the question.';
                } else {
                    deMessage = textAnswers.filter(item => item !== null).join("\n");
                }

                // deMessage = JSON.parse(response.data.answer).blocks.filter(block=>block.text.length > 0).map(block=>block.text).toString()
                time = Date.now();
                onSetChatData({
                    message: deMessage,
                    links,
                    time,
                    sender: zinniaInfo,
                });
                setIsAnswering(false);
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
                        id: current_user.id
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
                    {spaceChat?.messages.map((element, index) => {
                        return (
                            <div key={`${current_user.id} ${index}`} className={element.sender.id === current_user.id ? 'MyMessage' : null}>
                                <ChatBox key={`${current_user.id} ${index}`} messageInfo={element} />
                            </div>
                        );
                    })}
            </div>
            <div className="SendLayout">
                <div className="SendContainer">
                    <input
                        value={chatText}
                        placeholder={isAnswering ? zinniaAnsweringMessage :'Send message'}
                        onChange={handleChangeText}
                        onKeyPress={handleKeyPress}
                        disabled={isAnswering}
                    ></input>
                    <SendButton size="2.375rem" onClick={handleSendMessage} />
                </div>
            </div>
        </div>
    );
};
export default Chat;
