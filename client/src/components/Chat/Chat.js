import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { notifySendChat } from '../Space/socket';
import { addChat } from '../../actions';
import CrossButton from '../Common/Button/Cross';
import SendButton from '../Common/Button/Send';
import LLM from '../Common/Icon/LLM';
import ChatBox from './ChatBox';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { decrypt } from '../../utils/cipher';
import './Chat.css';
import useDisplay from '../../utils/CustomHooks/useDisplay';
import { deRetrieval, deRetrievalAli } from '../../actions/db';
import MenuHorizontal from '../Common/Icon/MenuHorizontal';
import TranslationMenu from '../Common/ETC/TranslationMenu';
import { formatLanguageCode } from '../../utils/formatLanguage';
import { languageList } from '../../constants/dropDownMenuItem';

const Chat = ({ isDigitalExpertOnlyMode, isDisplay, onChatClose, onOpenSpaceWithRef, onOpenContent, isInSpace }) => {
    const dispatch = useDispatch();
    const { display } = useDisplay();

    const currentUser = useSelector(state => state.current_user.data);
    const currentUserLang = useSelector(state => state.current_user.data.transcript_lang);
    const chats = useSelector(state => state.chat.chats);
    const [message, setMessage] = useState('');
    const [isDigitalExpert, setIsDigitalExpert] = useState(false);
    const [isDisabled, setIsDisabled] = useState(true);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [enableTranslation, setEnableTranslation] = React.useState(false);
    const format = React.useRef(null);

    const scrollRef = React.useRef();

    React.useEffect(() => {
        if (!isDisplay) return;
        // 소켓 미연결시 연결 로직
        if (isDigitalExpertOnlyMode) {
            setIsDigitalExpert(true);
        }
    }, [isDigitalExpertOnlyMode, isDisplay]);

    React.useEffect(() => {
        if (!isDisplay) return;
        if (currentUser) {
            setIsDisabled(false);
        }
    }, [isDisplay, currentUser]);

    React.useEffect(() => {
        if (!isDisplay) return;
        // 스크롤
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [isDisplay, chats]);

    const handleChangeText = event => {
        setMessage(event.target.value);
    };

    const handleKeyPress = e => {
        if (message === '' || message === null) return;

        // keydown 이벤트 관련 크롬 버그 대처용 (https://minjung-jeon.github.io/IME-keyCode-229-issue/ 참고)
        if (e.isComposing || e.keyCode === 229) return;

        //엔터 감지시 메시지 전송
        if (e.key === 'Enter') {
            e.preventDefault();
            sendMessage();
        }
    };

    const toggleDigitalExpert = e => {
        setIsDigitalExpert(!isDigitalExpert);
    };

    const sendMessage = async () => {
        if (isDisabled) return;
        if (message.trim() !== '') {
            let data = {
                id: uuidv4(),
                time: Date.now(),
                sender: {
                    id: currentUser.id,
                    first_name: currentUser.first_name,
                    last_name: currentUser.last_name,
                    profile_url: currentUser.profile_url,
                },
                message,
                is_read: true,
                format: null,
            };

            //1-1 상태 업데이트->로컬 메시지 출력
            dispatch(addChat(data));

            if (!isDigitalExpertOnlyMode) {
                //1-2 메시지 전송
                notifySendChat(message, null);
            }

            if (isDigitalExpert) {
                setIsDisabled(true);
                setMessage('Digital expert is creating answer...');

                // de 질문 및 답변 수신
                const answer = await askDigitalExpert(message);
                
                setIsDisabled(false);

                //2-1 상태 업데이트->로컬 메시지 출력
                data = {
                    id: uuidv4(),
                    time: Date.now(),
                    message: answer,
                    is_read: true,
                    format: format.current,
                };

                dispatch(addChat(data));

                //2-2 답변 메시지 전송
                notifySendChat(answer, format.current);
            } else {
                if(format.current !== null) {
                    format.current = null;
                }
            }

            setMessage('');
        }
    };

    const askDigitalExpert = async message => {
        let result;
        try {
            let request;
            const apiAddress = currentUser.digital_expert.api_address;
            
            //주소가 ali 인지 zinnospace.com in-house 인지 확인
            if(!apiAddress.includes('alli')) {
                format.current = 'JSON';
                request = await deRetrieval(apiAddress, currentUser.company_id, message);
            } else {
                format.current = 'MARKDOWN';
                request = await deRetrievalAli(currentUser, format.current, message);
            }
            const { success, data } = request;

            if (success) {
                console.log(`received digital expert response`);
                result = data;
            } else {
                result = 'failed to get digital expert response';
                console.log(result);                
            }
        } catch (error) {
            console.log('error', error.message);
            result = error.message;
        }
        
        return result;
    };

    const handleMenuOpen = event => {
        setAnchorEl(event.currentTarget);
    };

    const handleToggleTranslation = e => {
        setEnableTranslation(e.target.checked);
    };

    const handleClickReference = (metaData) => {
        if(isInSpace) {
            onOpenContent(metaData);
        } else {
            onOpenSpaceWithRef(metaData);
        }
    }

    const findLanguageName = languageCode => {
        const langCode = formatLanguageCode(languageCode);
        let result = languageList.find(language => language.languageCode === langCode);
        if (!result) result = currentUserLang;
        return result;
    };

    return isDisplay ? (
        <div>
            <div
                className="SpaceChatContainer"
                style={
                    display === 'mobile'
                        ? { width: '100%', borderRadius: 'unset', boxShadow: 'unset' }
                        : null
                }
            >
                <div className="ChatHeader">
                    <label className="Title3">Chat</label>
                    <div className={'ChatOption'} onClick={handleMenuOpen}>
                        <MenuHorizontal />
                    </div>
                    <CrossButton onClick={onChatClose} size={24} color="#B2B2B2" />
                </div>
                <div className="ChatBody" ref={scrollRef}>
                    {chats.map(chat => (
                        <ChatBox
                            key={chat.id}
                            data={chat}
                            isSelfMessage={chat.sender.id === currentUser.id ?? true}
                            enableTranslation={enableTranslation}
                            findLanguageName={findLanguageName}
                            onClickReference={handleClickReference}
                        />
                    ))}
                </div>
                <div
                    className={`ChatFooter ${isDigitalExpert ? 'DigitalExpertMode' : 'NormalMode'}`}
                >
                    <button
                        className="LLMButton"
                        disabled={isDigitalExpertOnlyMode}
                        onClick={toggleDigitalExpert}
                    >
                        <LLM color={!isDigitalExpert ? 'grey' : null} />
                    </button>
                    <input
                        value={message}
                        placeholder={isDigitalExpert ? 'Ask Digital Expert' : 'Type a message'}
                        onChange={handleChangeText}
                        onKeyDown={handleKeyPress}
                        disabled={isDisabled}
                    ></input>
                    <SendButton className="SendButton" onClick={sendMessage} />
                </div>
            </div>
            <TranslationMenu
                anchorEl={anchorEl}
                setAnchorEl={setAnchorEl}
                enableTranslation={enableTranslation}
                findLanguageName={findLanguageName}
                onToggleTranslation={handleToggleTranslation}
            />
        </div>
    ) : null;
};

export default React.memo(Chat);
