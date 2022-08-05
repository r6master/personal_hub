import * as React from 'react';
import Typography from '@mui/material/Typography';
import { MessageStyle, MessageTitleStyle } from '../Style/CommonComponentStyle';
import ButtonBaseFrame from '../Button/BaseFrame';
import BaseFrame from './BaseFrame';

const Message = props => {
    const { width, height, onClick, onClose, message, targetObject, visible, title, cancelIcon, okIcon, okButtonName, okButtonColor } = props;
    const handleClick = event => {
        onClick(event);
    };
    const handleClose = event => {
        onClose(event);
    };
    const renderContents = (
        <article>
            <Typography style={MessageStyle} gutterBottom>
                 {message}
            </Typography>
            <Typography style={MessageTitleStyle} gutterBottom>
                {targetObject}
            </Typography>
        </article>
    );
    const renderButton = (
        <div className='MessageActionContainer'>
            <div>
                <ButtonBaseFrame
                    onClick={handleClose}
                    icon={cancelIcon}
                    isOutlined={true}
                    isLoading={false}
                    baseColor='#8F90A6'
                    loadingPosition="start"
                    title="Cancel"
                    width={93}
                    height={33}
                />
            </div>
            <div>
                <ButtonBaseFrame
                    onClick={handleClick}
                    icon={okIcon}
                    isOutlined={true}
                    isLoading={false}
                    baseColor={okButtonColor ?  okButtonColor: "#3E7BFA"}
                    loadingPosition="start"
                    title={okButtonName ? okButtonName : "OK"}
                    width={93}
                    height={33}
                />
            </div>
        </div>
    );

    return (
        <BaseFrame
            isOpen={visible}
            isClose={false}
            title={title}
            contents={renderContents}
            action={renderButton}
            width={width}
            height={height}
        />
    );
};

export default Message;
