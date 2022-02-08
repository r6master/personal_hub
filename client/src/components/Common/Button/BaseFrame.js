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
} from '../Style/CommonComponentStyle';
import { LoadingButton } from '@mui/lab';
import * as ColorTypes from '../Style/ColorType';

const BaseFrame = props => {
    const handleClick = event => {
        props.onClick(event);
    };

    return (
        <LoadingButton
            onClick={props.onClick ? handleClick : null}
            type={props.type}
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
            }}
        >
            {props.title}
        </LoadingButton>
    );
};

export default BaseFrame;
