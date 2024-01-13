import * as React from 'react';
import { useDispatch } from 'react-redux';
import { readChat } from '../../actions';
import './Chat.css';
import UserAvatar from '../Common/ETC/UserAvatar';
import { formatTimePast } from '../../utils/formatTime';

const ChatBox = props => {
    const isSelfMessage = props.isSelfMessage;
    const { id, markdown, sender, message, timestamp } = props.data;
    const dispatch = useDispatch();

    const [markdownTexts, setMarkdownTexts] = React.useState([]);
    const [markdownLinks, setMarkdownLinks] = React.useState([]);

    React.useEffect(() => {
        if (!message) return;
        if (markdown === 'ali') {
            //ali markdown 핸들링
            extractLinksAndText(message);
        } else {
            //일반 텍스트 핸들링
            setMarkdownTexts([message]);
        }

        //읽음 처리 상태 반영
        dispatch(readChat(id));
    }, []);

    function extractLinksAndText(jsonString) {
        const data = JSON.parse(jsonString);
        const { blocks, entityMap } = data;

        const updatedTexts = blocks.filter(block => block.text.length > 0).map(block => block.text);
        const links = Object.keys(entityMap).map(key => {
            if (entityMap[key].type === 'LINK') return entityMap[key].data.url;
        });

        setMarkdownTexts(updatedTexts);
        setMarkdownLinks(links);
    }

    const renderStringWithLinks = text => {
        const regex = /\[(\d+)\]/g;
        const elements = [];

        text.split(regex).forEach((part, index) => {
            if (index % 2 === 0) {
                // 일반 텍스트
                elements.push(<span key={`${id}-text-${index}`}>{part}</span>);
            } else {
                // 링크 인덱스 추출 (배열은 0부터 시작하므로 -1)
                const linkIndex = parseInt(part, 10) - 1;
                if (linkIndex >= 0 && linkIndex < markdownLinks.length) {
                    // 링크 요소 추가
                    elements.push(
                        <a
                            href={`${markdownLinks[linkIndex]}`}
                            target="myIframe"
                            key={`${id}-link-${index}`}
                        >
                            {`[${part}]`}
                        </a>,
                    );
                } else {
                    // 링크 인덱스가 배열 범위를 벗어난 경우, 텍스트 그대로 추가
                    elements.push(<span key={`${id}-text-${index}`}>{`[${part}]`}</span>);
                }
            }
        });

        return elements;
    };

    return (
        <div key={id} className={isSelfMessage ? 'ChatBoxRow SelfMessage' : 'ChatBoxRow'}>
            <div>
                {!isSelfMessage && (
                    <div className="senderAvatar">{<UserAvatar user={sender} />}</div>
                )}
            </div>
            <div className={isSelfMessage ? 'ChatBox Self' : 'ChatBox Other'}>
                <div className="UserInfo">
                    {!isSelfMessage && (
                        <label className="UserName">{`${sender.first_name} ${sender.last_name}`}</label>
                    )}
                    <label className="MessageTime">{formatTimePast(timestamp)}</label>
                </div>
                <div
                    className={isSelfMessage ? 'TextBox Self' : 'TextBox Other'}
                    style={{ wordBreak: 'break-all' }}
                >
                    {markdownTexts.map((string, index) => (
                        <React.Fragment key={`${id}-text-${index}`}>
                            {renderStringWithLinks(string)}
                            {index < markdownTexts.length - 1 && <br />}
                        </React.Fragment>
                    ))}
                </div>
            </div>
        </div>
    );
};
export default ChatBox;
