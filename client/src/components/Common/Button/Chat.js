import * as React from 'react';
import { IconButton } from '@mui/material';
import { controlButtonStyle } from '../Style/CommonComponentStyle';
import ChatIcon from '../Icon/Chat';
import * as ColorTypes from '../Style/ColorType';
import EffectBadge from '../ETC/EffectBadge';

const Chat = props => {
    const { isNew, onClick } = props;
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
        // onConfirmMessage();
    };

    return (
        <>
            <IconButton
                className={props.ButtonStyle}
                style={controlButtonStyle(ColorTypes.WHITE)}
                onClick={handleClick}
                component="span"
            >
                {isNew ? (
                    <EffectBadge
                        color={ColorTypes.RED}
                        positionVertical={'top'}
                        positionHorizontal={'right'}
                        variant="dot"
                        component={<ChatIcon />}
                    />
                ) : (
                    <ChatIcon />
                )}
            </IconButton>
        </>
    );
};

export default Chat;
