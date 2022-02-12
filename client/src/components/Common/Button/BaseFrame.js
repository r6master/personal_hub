import * as React from 'react';
import {
    BaseButtonContainButtonStyle,
    BaseButtonOutLineButtonStyle,
    baseButtonTheme,
} from '../Style/CommonComponentStyle';
import { LoadingButton } from '@mui/lab';
import * as ColorTypes from '../Style/ColorType';
import { ThemeProvider } from '@mui/material/styles';

const BaseFrame = props => {
    const handleClick = event => {
        props.onClick(event);
    };

    return (
        <ThemeProvider theme={baseButtonTheme}>
            <LoadingButton
                type={props.type}
                onClick={handleClick}
                loadingPosition={props.loadingPosition}
                loading={props.isLoading}
                startIcon={props.icon}
                variant={props.isOutlined ? 'outlined' : 'contained'}
                disabled={props.isDisabled}
                style={
                    props.isDisabled
                        ? null
                        : props.isOutlined
                        ? BaseButtonOutLineButtonStyle(props.baseColor)
                        : BaseButtonContainButtonStyle(props.baseColor, props.fontColor)
                }
                sx={{
                    'margin-left': '0px',
                    width: props.width,
                    height: props.height,
                    'font-size': 'smaller',
                    'text-transform': 'none',
                    'margin-right': '0px',
                }}
            >
                {props.title}
            </LoadingButton>
        </ThemeProvider>
    );
};

export default BaseFrame;
