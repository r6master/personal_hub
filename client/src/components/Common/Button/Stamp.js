import * as React from 'react';
import StampIcon from '../Icon/Stamp';
import { IconButton } from '@mui/material';
import { ToolBarButtonStyle, ToolBarButtonActivateStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';
import { Badge } from '@mui/material';


const Stamp = props => {
    const { onClick, type, BGColor, isActivate, iconColor, badgeIcon } = props;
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
                <Badge
                    overlap="circular"
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    badgeContent={badgeIcon}
                >
                    <StampIcon size={27} color={iconColor} BGColor={BGColor} />
                </Badge>
            </IconButton>
        </ThemeProvider>
    );
};

export default Stamp;
