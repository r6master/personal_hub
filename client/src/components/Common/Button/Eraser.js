import * as React from 'react';
import { IconButton } from '@mui/material';
import EraserIcon from '../Icon/Eraser';
import { ToolBarButtonStyle, ToolBarButtonActivateStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';

const Eraser = props => {
    const { onClick, isActivate, type } = props;
    const handleClick = prop => e => {
        onClick(e, prop);
    };

    return (
        <ThemeProvider
            theme={
                isActivate
                    ? ToolBarButtonActivateStyle()
                    : ToolBarButtonStyle(ColorTypes.TOOL_BAR_COLOR)
            }
        >
            <IconButton onClick={handleClick(type)} component="span">
                <EraserIcon size={22} color={isActivate ? ColorTypes.MAINBLUE : ColorTypes.TOOL_BAR_ICON} />
            </IconButton>
        </ThemeProvider>
    );
};

export default Eraser;
