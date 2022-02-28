import * as React from 'react';
import { IconButton } from '@mui/material';
import { chatButtonStyle, chevronRightButtonStyle } from '../Style/CommonComponentStyle';
import ChatIcon from '../Icon/Chat';
import ChevronBoldRight from '../Icon/ChevronBoldRight';
import * as ColorTypes from '../Style/ColorType';
import EffectBadge from '../ETC/EffectBadge';

const Chat = props => {
    const { isNew, onClick, onConfirmMessage } = props;
    const [isChat, setIsChat] = React.useState(false);

    const handleClick = () => {
        let result = isChat;
        if (isChat) {
            result = false;
        } else {
            result = true;
        }

        setIsChat(result);
        onClick(result);
        onConfirmMessage();
    };

    return (
        <>
            {isChat ? (
                <IconButton
                    className={props.ButtonStyle}
                    style={chevronRightButtonStyle(ColorTypes.MAINBLUE)}
                    onClick={handleClick}
                    component="span"
                >
                    <ChevronBoldRight color={ColorTypes.WHITE} />
                </IconButton>
            ) : (
                <IconButton
                    className={props.ButtonStyle}
                    style={chatButtonStyle(ColorTypes.WHITE)}
                    onClick={handleClick}
                    component="span"
                >
                    {isNew ? (
                        <EffectBadge
                            color={ColorTypes.RED}
                            positionVertical={'top'}
                            positionHorizontal={'right'}
                            variant="dot"
                            component={<ChatIcon color={ColorTypes.MAINBLUE} />}
                        />
                    ) : (
                        <ChatIcon color={ColorTypes.MAINBLUE} />
                    )}
                </IconButton>
            )}
        </>
    );
};

export default Chat;
