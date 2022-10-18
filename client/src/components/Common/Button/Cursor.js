import * as React from 'react';
import { IconButton } from '@mui/material';
import CursorIcon from '../Icon/Cursor';
import { ToolBarButtonStyle, ToolBarButtonActivateStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';

const Cursor = props => {
    const { onClick, isActivate, type, color, disabled } = props;
    const handleClick = prop => () => {
        onClick(prop);
    };

    return (
        <ThemeProvider
            theme={
                isActivate
                    ? ToolBarButtonActivateStyle()
                    : ToolBarButtonStyle(ColorTypes.TOOL_BAR_COLOR)
            }
        >
            <IconButton onClick={handleClick(type)} component="span" disabled={disabled}>
                <CursorIcon size={22} color={color} />
            </IconButton>
        </ThemeProvider>
    );
};

export default Cursor;
