import {
    FormControl,
    FormGroup,
    FormLabel,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
} from '@mui/material';
import React from 'react';
import { useState } from 'react';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import * as ColorTypes from '../Common/Style/ColorType';
import './Style/DetailSearch.css';

function DetailSearchModal(props) {
    const [type, setType] = useState('');
    const [duration, setDuration] = useState('');

    const handleDuration = e => {
        setDuration(e.target.value);
    };
    const handleType = e => {
        setType(e.target.value);
    };

    return (
        <div className="DetailSearchContainer">
            <div className="DetailSearchBox">
                <TextField label={'Search Space'} size="small" fullWidth />
            </div>
            <Stack flexDirection="row" gap={'1rem'} marginBottom={'15rem'}>
                <div className="ContentType OptionSelect">
                    <FormGroup>
                        <FormLabel sx={{ marginBottom: '1rem' }}>Content Type</FormLabel>
                        <FormControl fullWidth size="small">
                            <InputLabel>Content Type</InputLabel>
                            <Select onChange={handleType} value={type} label="Content Type">
                                <MenuItem value={'pdf'}>PDF</MenuItem>
                                <MenuItem value={'image'}>Image</MenuItem>
                                <MenuItem value={'3da'}>3D Model</MenuItem>
                                <MenuItem value={'video'}>Video</MenuItem>
                            </Select>
                        </FormControl>
                    </FormGroup>
                </div>
                <div className="Duration OptionSelect">
                    <FormGroup>
                        <FormLabel sx={{ marginBottom: '1rem' }}>Content Type</FormLabel>
                        <FormControl fullWidth size="small">
                            <InputLabel>Duration</InputLabel>
                            <Select onChange={handleDuration} value={duration} label="Duration">
                                {/* Time value in minitues */}
                                <MenuItem value={30}>30 min</MenuItem>
                                <MenuItem value={60}>1 hour</MenuItem>
                                <MenuItem value={180}>3 hours</MenuItem>
                                <MenuItem value={360}>6 hours</MenuItem>
                            </Select>
                        </FormControl>
                    </FormGroup>
                </div>
            </Stack>
            <div>
                <ButtonBaseFrame
                    title="Search"
                    loadingPosition="start"
                    isLoading={false}
                    isOutlined={true}
                    colorType={ColorTypes.BLUE}
                />
            </div>
        </div>
    );
}

export default DetailSearchModal;
