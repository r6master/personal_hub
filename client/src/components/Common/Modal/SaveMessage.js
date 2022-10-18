import React from 'react';
import { Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import { MessageStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import BaseFrame from './BaseFrame';
import ButtonBaseFrame from '../Button/BaseFrame';

function SaveMessage(props) {
    const { visible, title, message, onSave, onClose } = props;

    const handleClickSave = event => {
        onSave(event);
    };

    const handleCancelClick = event => {
        onClose(event);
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
                onClick={handleCancelClick}
                icon={<CloseIcon />}
                isOutlined={true}
                isLoading={false}
                colorType={ColorTypes.GRAY}
                loadingPosition="start"
                title="Cancel"
            />
            <ButtonBaseFrame
                onClick={handleClickSave}
                icon={<SaveIcon />}
                isOutlined={true}
                isLoading={false}
                colorType={ColorTypes.BLUE}
                loadingPosition="start"
                title="Save"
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
}

export default SaveMessage;
