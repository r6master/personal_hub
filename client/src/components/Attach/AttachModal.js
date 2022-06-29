import { Dialog } from '@mui/material';
import React from 'react';
import Preview from '../Preview';
import CloseButton from '../Common/Button/Cross';

function AttachModal(props) {
    const { thumbnail_url, type, url, isVisible, handleOnCancel } = props;

    const getModalBodyHeight = () => {
        if (type?.includes('image')) return { height: '80vh' };
        else return { height: '100%' };
    };

    return (
        <Dialog open={isVisible} fullWidth>
            <div style={getModalBodyHeight()}>
                <div style={{ position: 'absolute', right: '0' }}>
                    <CloseButton onClick={handleOnCancel} />
                </div>
                <Preview thumbnail_url={thumbnail_url} type={type} url={url} width="100%" />
            </div>
        </Dialog>
    );
}

export default AttachModal;
