import React from 'react';
import Preview from '../Preview';
import ModalBaseFrame from '../Common/Modal/BaseFrame';

function AttachModal(props) {
    const { thumbnail_url, type, url, isVisible, handleOnCancel } = props;

    const getModalBodyHeight = () => {
        if (type?.includes('image')) return '80vh';
        else return '100%';
    };

    const renderContents = (
        <div style={{ height: getModalBodyHeight(), width: '90%', margin: 'auto' }}>
            <Preview thumbnail_url={thumbnail_url} type={type} url={url} width="100%" />
        </div>
    );

    return (
        <ModalBaseFrame
            isOpen={isVisible}
            contents={renderContents}
            onClick={handleOnCancel}
            isClose={true}
        />
    );
}

export default AttachModal;
