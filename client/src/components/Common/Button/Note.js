import { IconButton } from '@mui/material';
import React from 'react';
import NoteIcon from '../Icon/NoteIcon';
import { controlButtonStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
function Note(props) {
    const { onClick } = props;

    const handleClick = () => {
        if (onClick) {
            onClick();
        }
    };

    return (
        <>
            <IconButton
                className={props.ButtonStyle}
                style={controlButtonStyle(ColorTypes.WHITE)}
                onClick={handleClick}
                component="span"
            >
                <NoteIcon size />
            </IconButton>
        </>
    );
}

export default Note;
