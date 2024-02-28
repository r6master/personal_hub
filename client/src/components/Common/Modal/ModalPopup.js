import * as React from 'react';
import { Modal } from '@mui/material';
import CrossButton from '../Button/Cross';
import Cross from '../Icon/Cross';
import '../Common.css';

const ModalPopup = props => {
    const {
        isOpen,
        title,
        body,
        footer,
        handleMessage,
        onClose,
    } = props;

    return (
        <Modal open={isOpen} onClose={onClose}>
            <div className="ModalPopup General">
                <div className="Header">
                    <label className="Title">{title}</label>
                    <button onClick={onClose}>
                        <Cross/>
                    </button>
                </div>
                <div className="Body">{body}</div>
                <div className="Footer">
                    {handleMessage ? (<label>{handleMessage}</label>): null}
                    {footer}
                </div>
            </div>
        </Modal>
    );
};

export default ModalPopup;
