import * as React from 'react';
import { IconButton } from '@mui/material';
import PlusCircleIcon from '../Icon/PlusCircle';
import { ToolBarButtonStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';

const PlusCircle = props => {
    const { onClick, size, color } = props;
    const handleClick = event => {
        onClick(event);
    };

    return (
        <ThemeProvider theme={ToolBarButtonStyle(ColorTypes.TOOL_BAR_COLOR)}>
            <IconButton onClick={handleClick} component="span">
                <PlusCircleIcon size={size} color={color} />
            </IconButton>
        </ThemeProvider>
    );
};

export default PlusCircle;
