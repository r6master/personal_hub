import { MenuItem } from '@mui/material';
import { FormControl } from '@mui/material';
import { Button } from '@mui/material';
import { styled } from '@mui/material';
import { Dialog } from '@mui/material';
// import { Input } from '@mui/material';
import { Select } from '@mui/material';
import React from 'react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import BaseFrame from '../Common/SelectBox/BaseFrame';
import { UploaderStyle, UploaderSelectStyle } from './FileUploaderStyle';

const FileUploader_WIP = props => {
    const { onLocalAttach, onServerAttach, onRemove } = props;

    const Input = styled('input')({
        display: 'none',
    });

    // const DROP_ITEM = [
    //     { type: 'null', name: 'All' },
    //     {
    //         type: 'local',
    //         name: (
    //             <div>
    //                 <label htmlFor="contained-button-file">
    //                     <input
    //                         id="contained-button-file"
    //                         type="file"
    //                         multiple
    //                         accept=".png, .jpg, .jpeg, .mp3,.wav,.ogg,.mp4,.avi,.mov,.wmv,.pdf"
    //                         style={{ display: 'none' }}
    //                         onChange={onLocalAttach}
    //                     />
    //                     <Button component="span" href="/api/file">
    //                         From Local
    //                     </Button>
    //                 </label>
    //             </div>
    //         ),
    //     },
    //     { type: 'server', name: 'From Server' },
    // ];

    const dispatch = useDispatch();
    const guide_mode = useSelector(state => state.guide_mode);
    const is_modifying = useSelector(state => state.is_modifying);

    const [value, setValue] = useState('');
    const [resourceListModalVisible, setResourceListModalVisible] = useState(false);
    const [guideListModalVisible, setGuideListModalVisible] = useState(false);
    // const [value, setValue] = useState({
    //     dropItem: 'null',
    // });

    const handleSelect = e => {
        setValue(e.target.value);
    };
    // const handleSelect = (optionType, value) => {
    //     setValue({
    //         [optionType]: value,
    //     });
    // };

    const handleResourceListModalOpen = () => {
        setResourceListModalVisible(!resourceListModalVisible);
    };

    return (
        <>
            {/* <BaseFrame
                title="ALL"
                item={DROP_ITEM}
                onClick={handleSelect}
                width={'10.5rem'}
                activateOption={value}
                optionType={'privacy_level'}
            /> */}

            <FormControl sx={UploaderStyle}>
                {/* <Select sx={UploaderSelectStyle} disabled={guide_mode === 'VIEW' && !is_modifying}> */}
                <Select sx={UploaderSelectStyle} label="Add" value={value} onChange={handleSelect}>
                    <MenuItem value="From Local">
                        <label htmlFor="contained-button-file">
                            <input
                                id="contained-button-file"
                                type="file"
                                multiple
                                accept=".png, .jpg, .jpeg, .mp3,.wav,.ogg,.mp4,.avi,.mov,.wmv,.pdf"
                                style={{ display: 'none' }}
                                onChange={onLocalAttach}
                            />
                            <Button component="span" href="/api/file">
                                From Local
                            </Button>
                        </label>
                    </MenuItem>
                    <MenuItem value="From Server" onClick={handleResourceListModalOpen}>
                        <Button component="span">From Server</Button>
                    </MenuItem>
                    {props.className && (
                        <MenuItem value="Attach Guide">
                            <Button component="span">Attach Guide</Button>
                        </MenuItem>
                    )}
                </Select>
            </FormControl>
            {/* <Dialog/> */}
        </>
    );
};

export default FileUploader_WIP;
