import React, { useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import AttachGuideModal from '../Modals/AttachGuideModal';
import AttachableResourceModal from './AttachableResourceModal';
import BaseFrame from '../Common/SelectBox/BaseFrame';

const FileUploader = props => {
    const { onLocalAttach, onServerAttach, onGuideAttach, attachType } = props;

    const inputRef = useRef();
    const serverRef = useRef();
    const guideRef = useRef();

    const guide_mode = useSelector(state => state.guide_mode);
    const is_modifying = useSelector(state => state.is_modifying);

    const [resourceListModalVisible, setResourceListModalVisible] = useState(false);
    const [guideListModalVisible, setGuideListModalVisible] = useState(false);
    const [value, setValue] = useState({ storage: '' });

    const items = [
        { type: 'local', name: 'FROM LOCAL' },
        { type: 'server', name: 'FROM SERVER' },
        ...(props.className ? [{ type: 'guide', name: 'ATTACH GUIDE' }] : []),
    ];

    const handleStorageSelect = (optionType, value) => {
        setValue({ [optionType]: value });
        switch (value) {
            case 'local':
                inputRef.current.click();
                break;
            case 'server':
                serverRef.current.click();
                break;
            case 'guide':
                guideRef.current.click();
                break;
        }
    };

    const handleResourceListModalOpen = () => {
        setResourceListModalVisible(!resourceListModalVisible);
    };

    const handleGuideListModalOpen = () => {
        setGuideListModalVisible(!guideListModalVisible);
    };

    const handleModalOk = selectedResources => {
        if (selectedResources.length !== 0) {
            onServerAttach(selectedResources);
        }
        setResourceListModalVisible(!resourceListModalVisible);
    };

    const handleGuideAttach = data => {
        onGuideAttach(data);
    };

    return (
        <>
            <BaseFrame
                isTitle={value.storage === '' ? true : false}
                title={'ADD'}
                width="11rem"
                item={items}
                optionType={'storage'}
                activateOption={value.storage}
                onClick={handleStorageSelect}
                disabled={guide_mode === 'VIEW' && !is_modifying}
            />
            <input
                type="file"
                multiple
                accept=".png, .jpg, .jpeg, .mp3,.wav,.ogg,.mp4,.avi,.mov,.wmv,.pdf"
                style={{ display: 'none' }}
                onClick={e => (e.target.value = null)}
                onChange={onLocalAttach}
                ref={inputRef}
            />
            <input
                type={'button'}
                style={{ display: 'none' }}
                onClick={handleResourceListModalOpen}
                ref={serverRef}
            />
            <input
                type={'button'}
                style={{ display: 'none' }}
                onClick={handleGuideListModalOpen}
                ref={guideRef}
            />
            <AttachableResourceModal
                isOpen={resourceListModalVisible}
                onClose={handleResourceListModalOpen}
                onAdd={handleModalOk}
            />
            {guideListModalVisible && (
                <AttachGuideModal
                    visible={guideListModalVisible}
                    width="60%"
                    onCancel={handleGuideListModalOpen}
                    onRowClick={handleGuideAttach}
                />
            )}
        </>
    );
};

export default FileUploader;
