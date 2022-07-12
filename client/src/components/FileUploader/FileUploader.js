import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { MenuItem, FormControl, Button, Select } from '@mui/material';
import { UploaderStyle, UploaderSelectStyle } from './FileUploaderStyle';
import AttachGuideModal from '../Modals/AttachGuideModal';
import AttachableResourceModal from './AttachableResourceModal';

const FileUploader = props => {
    const { onLocalAttach, onServerAttach, onGuideAttach, attachType } = props;

    const guide_mode = useSelector(state => state.guide_mode);
    const is_modifying = useSelector(state => state.is_modifying);

    const [value, setValue] = useState('placeholder');
    const [resourceListModalVisible, setResourceListModalVisible] = useState(false);
    const [guideListModalVisible, setGuideListModalVisible] = useState(false);

    const handleSelect = e => {
        setValue(e.target.value);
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
            <FormControl sx={UploaderStyle}>
                <Select
                    sx={UploaderSelectStyle}
                    label="Add"
                    value={value}
                    onChange={handleSelect}
                    disabled={guide_mode === 'VIEW' && !is_modifying}
                >
                    <MenuItem disabled value="placeholder">
                        <Button component="span" disabled={guide_mode === 'VIEW' && !is_modifying}>
                            Add
                        </Button>
                    </MenuItem>
                    <MenuItem value="From Local">
                        <label htmlFor={attachType}>
                            <input
                                id={attachType}
                                type="file"
                                multiple
                                accept=".png, .jpg, .jpeg, .mp3,.wav,.ogg,.mp4,.avi,.mov,.wmv,.pdf"
                                style={{ display: 'none' }}
                                onClick={e => (e.target.value = null)}
                                onChange={onLocalAttach}
                                disabled={guide_mode === 'VIEW' && !is_modifying}
                            />
                            <Button component="span">From Local</Button>
                        </label>
                    </MenuItem>
                    <MenuItem value="From Server" onClick={handleResourceListModalOpen}>
                        <Button
                            component="span"
                            color="primary"
                            disabled={guide_mode === 'VIEW' && !is_modifying}
                        >
                            From Server
                        </Button>
                    </MenuItem>
                    {props.className && (
                        <MenuItem value="Attach Guide" onClick={handleGuideListModalOpen}>
                            <Button component="span">Attach Guide</Button>
                        </MenuItem>
                    )}
                </Select>
            </FormControl>
            <AttachableResourceModal
                isOpen={resourceListModalVisible}
                onClose={handleResourceListModalOpen}
                onAdd={handleModalOk}
            />
            {guideListModalVisible && (
                <AttachGuideModal
                    visible={guideListModalVisible}
                    width="60%"
                    onCancel={handleResourceListModalOpen}
                    onRowClick={handleGuideAttach}
                />
            )}
        </>
    );
};

export default FileUploader;
