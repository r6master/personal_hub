import * as React from 'react';
import { IconButton } from '@mui/material';
import MinusCircleIcon from '../Icon/MinusCircle';
import { ToolBarButtonStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';

const MinusCircle = props => {
    const { onClick, size, color, disabled } = props;
    let iconColor = ColorTypes.BLACK;

    if (color) iconColor = color;
    const handleClick = event => {
        onClick(event);
    };

    return (
        <ThemeProvider theme={ToolBarButtonStyle(ColorTypes.TOOL_BAR_COLOR)}>
            <IconButton onClick={handleClick} component="span" disabled={disabled}>
                <MinusCircleIcon size={size} color={iconColor} />
            </IconButton>
        </ThemeProvider>
    );
};

export default MinusCircle;
