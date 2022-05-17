import * as React from 'react';
import { IconButton } from '@mui/material';
import HighlightIcon from '../Icon/Highlight';
import { ToolBarButtonStyle, ToolBarButtonActivateStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';

const Highlight = props => {
    const { onClick, type, BGColor, isActivate, iconColor } = props;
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
                <HighlightIcon size={22} color={iconColor} BGColor={BGColor} />
            </IconButton>
        </ThemeProvider>
    );
};

export default Highlight;
