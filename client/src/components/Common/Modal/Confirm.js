import * as React from 'react';
import { Modal } from '@mui/material';
import CrossButton from '../Button/Cross';
import '../Common.css';

const Confirm = props => {
    const {
        isOpen,
        type,
        title,
        message,
        onCancel,
        onConfirm,
        isDisabled
    } = props;

    return (
        <Modal open={isOpen} onClose={onCancel}>
            <div className="ModalPopup Confirm">
                <div className="Header">
                    <label className='SemiTitle'>{title}</label>
                </div>
                <div className="Body">
                    <label className='Message'>{message}</label>
                </div>
                <div className="Footer Confirm">
                    <button className='SmallButton Clear TextBlue'  onClick={onCancel}>Cancel</button>
                    {type === 'delete' ? 
                    <button disabled={isDisabled} className='SmallButton Clear TextBoldRed' onClick={onConfirm}>Delete</button> :
                    <button className='SmallButton Clear TextBoldBlue' onClick={onConfirm}>OK</button>}
                </div>
            </div>
        </Modal>
    );
};

export default Confirm;
