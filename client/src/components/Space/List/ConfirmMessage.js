import { Modal } from '@mui/material';
import React from 'react';

export default function ConfirmMessage(props) {
    const { title, description, onCancel, onClick, isOpen, buttonText } = props;
    return (
        <Modal open={isOpen} BackdropProps={{style: {backgroundColor: 'transparent'}}}>
            <div className="ConfirmMessage">
                <div className="MessageContent">
                    <div className="Title ButtonText1">{title}</div>
                    <div className="Description Body2">{description}</div>
                </div>
                <div className="MessageButton">
                    <div className='ButtonText2 CancelBtn' onClick={onCancel}>Cancel</div>
                    <div className='ButtonText1 ConfirmBtn' onClick={onClick}>{buttonText}</div>
                </div>
            </div>
        </Modal>
    )
}