import { Modal } from '@mui/material';
import React from 'react';

function MessageBox(props) {
    const { title, description, onCancel, onClick, isOpen, width } = props;
    return (
        <Modal open={isOpen}>
            <div className="MessageBox" style={{ width: width ? width : '270px' }}>
                <div className="MessageBoxContent">
                    <div className="Title Headline">{title}</div>
                    <div className="Description Body2">{description}</div>
                </div>
                <div className="MessageBoxButtons">
                    <div className="CancelButton" onClick={onCancel}>
                        Cancel
                    </div>
                    <div className="ConfirmButton" onClick={onClick}>
                        {title}
                    </div>
                </div>
            </div>
        </Modal>
    );
}

export default MessageBox;
