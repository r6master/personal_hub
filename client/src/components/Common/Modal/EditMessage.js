import React from 'react';
import { Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import { MessageStyle } from '../Style/CommonComponentStyle';
import * as ColorTypes from '../Style/ColorType';
import BaseFrame from './BaseFrame';
import ButtonBaseFrame from '../Button/BaseFrame';

function EditMessage(props) {
    const { visible, title, message, onEdit, onClose } = props;

    const handleClickEdit = event => {
        onEdit(event);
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
                onClick={handleClickEdit}
                icon={<EditIcon />}
                isOutlined={true}
                isLoading={false}
                colorType={ColorTypes.BLUE}
                loadingPosition="start"
                title="Edit"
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

export default EditMessage;
