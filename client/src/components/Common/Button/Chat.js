import * as React from 'react';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import { chatButtonStyle, chevronRightButtonStyle } from '../Style/CommonComponentStyle';
import { Badge, Avatar } from '@mui/material';
import { styled } from '@mui/material/styles';
import ChatIcon from '../Icon/Chat';
import ChevronRight from '../Icon/ChevronRight';
import * as ColorTypes from '../Style/ColorType';
import EffectBadge from '../ETC/EffectBadge';

const Chat = props => {
    const { isNew, onClick } = props;
    const [isChat, setIsChat] = React.useState(true);

    const handleClick = () => {
        let result = isChat;
        if (isChat) {
            result = false;
        } else {
            result = true;
        }

        setIsChat(result);
        onClick(result);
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
                    <ChevronRight color={ColorTypes.WHITE} />
                </IconButton>
            ) : (
                <IconButton
                    className={props.ButtonStyle}
                    style={chatButtonStyle(ColorTypes.WHITE)}
                    onClick={handleClick}
                    component="span"
                >
                    <EffectBadge
                        color={ColorTypes.RED}
                        positionVertical={'top'}
                        positionHorizontal={'right'}
                        variant="dot"
                        component={<ChatIcon color={ColorTypes.MAINBLUE} />}
                    />
                </IconButton>
            )}
        </>
    );
};

export default Chat;
