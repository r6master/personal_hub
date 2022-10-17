import * as React from 'react';
import { Button, Modal } from '@mui/material';
import CrossButton from '../../../Common/Button/Cross';
import '../../Style/Spaces.css';
import QRCode from 'qrcode.react';

const QRModal = props => {
    const { isOpen, onClick, qr } = props;
    const handleClose = () => {};

    return (
        <Modal open={isOpen} onClose={handleClose}>
            <div className="SpaceQRModal">
                <div className="Header">
                    <div></div>
                    <label className="Title">QR Code</label>
                    <div>
                        <CrossButton onClick={onClick} size="12" />
                    </div>
                </div>
                <div className="QR">
                    <QRCode value={JSON.stringify(qr)} size={224} />
                </div>
                <label className='SmallTitle MainLabel'>Join With QR Code</label>
                <label className='Caption1 SubLabel'>Scan this with the Scanner app to join in instantly.</label>
            </div>
        </Modal>
    );
};

export default QRModal;
