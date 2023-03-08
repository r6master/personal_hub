import * as React from 'react';
import { IconButton } from '@mui/material';
import TextAlignCenterIcon from '../Icon/TextAlignCenter';
import { ToolBarButtonStyle, ToolBarButtonActivateStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';

const TextAlignCenter = props => {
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
                <TextAlignCenterIcon size={22} color={ColorTypes.BLACK} />
            </IconButton>
        </ThemeProvider>
    );
};

export default TextAlignCenter;
