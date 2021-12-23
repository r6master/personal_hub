import * as React from 'react';
import Button from '@mui/material/Button';
import {
    blueOutLineButtonStyle,
    blueContainButtonStyle,
    grayOutLineButtonStyle,
    grayContainButtonStyle,
    redOutLineButtonStyle,
    redContainButtonStyle,
} from '../Style/CommonComponentStyle';
import { LoadingButton } from '@mui/lab';
import * as ColorTypes from '../Style/ColorType';

const BaseFrame = props => {
    const handleClick = (event) => {
        props.onClick(event);
    };

    return (
        <LoadingButton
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
                    : props.isOutlined
                    ? grayOutLineButtonStyle
                    : grayContainButtonStyle
            }
            sx={{
                width: props.width,
                height: props.height,
            }}
        >
            {props.title}
        </LoadingButton>
    );
};

export default BaseFrame;
