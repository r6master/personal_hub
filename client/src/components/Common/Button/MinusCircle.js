import * as React from 'react';
import { IconButton } from '@mui/material';
import MinusCircleIcon from '../Icon/MinusCircle';
import { ToolBarButtonStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';

const MinusCircle = props => {
    const { onClick, size } = props;
    const handleClick = event => {
        onClick(event);
    };

    return (
        <ThemeProvider theme={ToolBarButtonStyle(ColorTypes.TOOL_BAR_COLOR)}>
            <IconButton onClick={handleClick} component="span">
                <MinusCircleIcon size={size} color={ColorTypes.BLACK} />
            </IconButton>
        </ThemeProvider>
    );
};

export default MinusCircle;
