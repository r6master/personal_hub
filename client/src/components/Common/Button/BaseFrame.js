import * as React from 'react';
import {
    BaseButtonContainButtonStyle,
    BaseButtonOutLineButtonStyle,
    BaseButtonBorderNoneButtonStyle,
    baseButtonTheme,
} from '../Style/CommonComponentStyle';
import { LoadingButton } from '@mui/lab';
// import { ThemeProvider } from '@mui/material/styles';

const BaseFrame = props => {
    const handleClick = event => {
        props.onClick(event);
    };

    let defaultFontSize = '0.75rem';
    if (props.fontSize) {
        defaultFontSize = props.fontSize;
    }

    const buttonStyle = () => {
        // if (!props.isDisabled) {
        if (props.isBorderNone) {
            return BaseButtonBorderNoneButtonStyle(
                props.isDisabled ? '#d9d9d9cc' : props.baseColor,
                props.width,
                props.height,
                defaultFontSize,
            );
        }

        if (props.isOutlined) {
            return BaseButtonOutLineButtonStyle(
                props.isDisabled ? '#d9d9d9cc' : props.baseColor,
                props.width,
                props.height,
                defaultFontSize,
            );
        } else {
            return BaseButtonContainButtonStyle(
                props.isDisabled ? '#d9d9d9cc' : props.baseColor,
                props.isDisabled ? 'rgba(0,0,0,.25)' : props.fontColor,
                props.width,
                props.height,
                defaultFontSize,
            );
        }
        // }
    };

    return (
        <>
     
            {/* <ThemeProvider theme={baseButtonTheme}> */}
            <LoadingButton
                type={props.type}
                onClick={handleClick}
                loadingPosition={props.loadingPosition}
                loading={props.isLoading}
                // loading={props.isLoading}
                startIcon={props.icon}
                variant={props.isOutlined ? 'outlined' : 'contained'}
                disabled={props.isDisabled}
                style={buttonStyle()}
            >
                {props.title}
            </LoadingButton>
            {/* </ThemeProvider> */}
        </>
    );
};

export default BaseFrame;
