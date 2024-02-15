import * as React from 'react';
import { Modal } from '@mui/material';
import CrossButton from '../Button/Cross';
import '../Style/Common.css';
import useDisplay from '../../../utils/CustomHooks/useDisplay';

const BaseFrame = props => {
    const {
        isOpen,
        title,
        body,
        footer,
        message,
        handleClose,
    } = props;
    const {display} = useDisplay()
    return (
        <Modal open={isOpen} onClose={handleClose}>
            <div className="ModalPopup" style={{width: display === 'mobile' ? '100%' : ""}}>
                <div className="Header">
                    <div className="Title">
                        <label>{title}</label>
                    </div>
                    <div className="CloseButton">
                        <CrossButton onClick={handleClose} size="24" />
                    </div>
                </div>
                <div className="Body">{body}</div>
                <div className="Footer">
                    {message ? (<label>{message}</label>): null}
                    {footer}
                </div>
            </div>
        </Modal>
    );
};

export default BaseFrame;
