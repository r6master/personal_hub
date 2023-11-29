import * as React from 'react';
import { IconButton } from '@mui/material';
import ShapeIcon from '../Icon/ShapeIcon';
import { ToolBarButtonStyle, ToolBarButtonActivateStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';

const Shape = props => {
    const { onClick, type, isActivate, iconColor, disabled } = props;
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
            <IconButton onClick={handleClick(type)} component="span" disabled={disabled}>
                <ShapeIcon size={22} color={iconColor} />
            </IconButton>
        </ThemeProvider>
    );
};

export default Shape;
