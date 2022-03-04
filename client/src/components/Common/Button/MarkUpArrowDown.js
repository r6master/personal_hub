import * as React from 'react';
import { IconButton } from '@mui/material';
import { ToolBarButtonStyle, ToolBarButtonActivateStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';
import MarkUpArrowDownIcon from '../Icon/MarkUpArrowDown';

const MarkUpArrowDown = props => {
    const { onClick, type, isActivate } = props;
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
            <IconButton onClick={handleClick(type)} component="span">
                <MarkUpArrowDownIcon size={25} />
            </IconButton>
        </ThemeProvider>
    );
};

export default MarkUpArrowDown;
