import * as React from 'react';
import { IconButton } from '@mui/material';
import UndoIcon from '../Icon/Undo';
import { ToolBarButtonStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';

const Undo = props => {
    const { onClick } = props;
    const handleClick = event => {
        onClick(event);
    };

    return (
        <ThemeProvider theme={ToolBarButtonStyle(ColorTypes.TOOL_BAR_COLOR)}>
            <IconButton onClick={handleClick} component="span">
                <UndoIcon size={20} color={ColorTypes.WHITE} />
            </IconButton>
        </ThemeProvider>
    );
};

export default Undo;
