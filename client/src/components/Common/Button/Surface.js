import * as React from 'react';
import { IconButton } from '@mui/material';
import SurfaceIcon from '../Icon/Surface';
import { ToolBarButtonStyle, ToolBarButtonActivateStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';

const Surface = props => {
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
                <SurfaceIcon size={22} color={iconColor} />
            </IconButton>
        </ThemeProvider>
    );
};

export default Surface;
