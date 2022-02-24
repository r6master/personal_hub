import * as React from 'react';
import { IconButton } from '@mui/material';
import TextAlignRightIcon from '../Icon/TextAlignRight';
import { ToolBarButtonStyle, ToolBarButtonActivateStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';

const TextAlignRight = props => {
    const { onClick, isActivate, type } = props;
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
                <TextAlignRightIcon size={20} color={ColorTypes.WHITE} />
            </IconButton>
        </ThemeProvider>
    );
};

export default TextAlignRight;
