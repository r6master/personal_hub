import * as React from 'react';
import { Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import { MessageStyle } from '../Style/CommonComponentStyle';
import ButtonBaseFrame from '../Button/BaseFrame';
import * as ColorTypes from '../Style/ColorType';
import BaseFrame from './BaseFrame';

export const OkMessage = props => {
    const { visible, title, message, onClick } = props;

    const handleClick = (event) => {
        onClick(event);
    };

    const renderContents = (
        <article>
            <Typography style={MessageStyle} gutterBottom>
                {message}
            </Typography>
        </article>
    );
    const renderButton = (
        <article>
            <ButtonBaseFrame
                onClick={handleClick}
                icon={<CheckIcon />}
                isOutlined={true}
                isLoading={false}
                colorType={ColorTypes.BLUE}
                loadingPosition="start"
                title="OK"
                width="100%"
            />
        </article>
    );

    return (
        <BaseFrame
            visible={visible}
            title={title}
            contents={renderContents}
            action={renderButton}
        />
    );
};

export default OkMessage;
