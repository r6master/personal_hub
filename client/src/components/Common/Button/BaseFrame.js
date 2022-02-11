import * as React from 'react';
import {
    blueOutLineButtonStyle,
    blueContainButtonStyle,
    grayOutLineButtonStyle,
    grayContainButtonStyle,
    redOutLineButtonStyle,
    redContainButtonStyle,
    logoBlueOutLineButtonStyle,
    logoBlueContainButtonStyle,
    whiteOutLineButtonStyle,
    whiteContainButtonStyle,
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
                        : props.colorType === ColorTypes.RED
                        ? props.isOutlined
                            ? redOutLineButtonStyle
                            : redContainButtonStyle
                        : props.colorType === ColorTypes.BLUE
                        ? props.isOutlined
                            ? blueOutLineButtonStyle
                            : blueContainButtonStyle
                        : props.colorType === ColorTypes.LOGOBLUE
                        ? props.isOutlined
                            ? logoBlueOutLineButtonStyle
                            : logoBlueContainButtonStyle
                        : props.colorType === ColorTypes.WHITE
                        ? props.isOutlined
                            ? whiteOutLineButtonStyle
                            : whiteContainButtonStyle
                        : props.isOutlined
                        ? grayOutLineButtonStyle
                        : grayContainButtonStyle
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
