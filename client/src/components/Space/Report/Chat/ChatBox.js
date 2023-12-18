import * as React from 'react';
import '../../Style/Spaces.css';
import UserAvatar from '../../../Common/ETC/UserAvatar';

const ChatBox = props => {
    const { key, sender, message, links } = props.messageInfo;

    const [text, setText] = React.useState([]);

    React.useEffect(() => {
        if (!message) return;
        extractHyperLinks();
    }, [message]);

    const extractHyperLinks = () => {
        // Extracting all hyperlinks using a regular expression
        const hyperlinkRegex = /\[\[(.*?)\]\]\((.*?)\)/g;
        let matches = [];
        let lastIndex = 0;
        let match;
        while ((match = hyperlinkRegex.exec(message)) !== null) {
            const [fullMatch, linkText, url] = match;
            matches.push({
                text: message.substring(lastIndex, match.index),
                linkText,
                url,
            });
            lastIndex = match.index + fullMatch.length;
        }

        // Adding the remaining text after the last link
        if (lastIndex < message.length) {
            matches.push({ text: message.substring(lastIndex) });
        }

        setText(matches);
    };

    return (
        <div key={key} className="ChatBox">
            <div className="senderAvatar">{<UserAvatar user={sender} />}</div>
            <div className="ChatBoxContent">
                <label className="ButtonText3">{`${sender.first_name} ${sender.last_name}`}</label>
                <div className="Body1" style={{ wordBreak: 'break-all' }}>
                    {text.map((segment, index) => (
                        <span key={index}>
                            {segment.text && <span>{segment.text}</span>}
                            {segment.linkText && <a href={segment.url} target="myIframe">[{segment.linkText}]</a>}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
};
export default React.memo(ChatBox);
