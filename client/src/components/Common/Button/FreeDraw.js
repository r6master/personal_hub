import * as React from 'react';
import { IconButton } from '@mui/material';
import FreeDrawIcon from '../Icon/FreeDraw';
import { ToolBarButtonStyle, ToolBarButtonActivateStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';

const FreeDraw = props => {
    const { onClick, type, isActivate, iconColor } = props;
    const handleClick = prop => (e) => {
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
                <FreeDrawIcon size={22} color={iconColor} />
            </IconButton>
        </ThemeProvider>
    );
};

export default FreeDraw;
