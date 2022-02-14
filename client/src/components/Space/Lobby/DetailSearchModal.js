import {
    Button,
    Checkbox,
    FormControl,
    FormControlLabel,
    FormGroup,
    FormLabel,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
} from '@mui/material';
import React from 'react';
import { useState } from 'react';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import BaseFrame from '../../Common/Modal/BaseFrame';
import Filter from '../../Common/Icon/Filter2';
import Loading from '../../Common/Icon/Loading1';
import * as ColorTypes from '../../Common/Style/ColorType';
import '../Style/DetailSearch.css';
import { SelectStackStyle, DetailSearchCheckBoxStyle } from '../Style/SpaceStyle';

function DetailSearchModal(props) {
    const { isOpen, onClose } = props;
    const [type, setType] = useState('');
    const [duration, setDuration] = useState('');
    const [isPublic, setIsPublic] = useState(false);

    const handleIsPublic = () => {
        setIsPublic(!isPublic);
        console.log(isPublic);
    };

    const handleDuration = e => {
        setDuration(e.target.value);
    };

    const handleType = e => {
        setType(e.target.value);
    };

    const renderContents = (
        <div className="DetailSearchContainer">
            <div className="DetailSearchBox">
                <TextField label={'Search Space'} size="small" fullWidth />
                <FormControlLabel
                    style={DetailSearchCheckBoxStyle}
                    control={<Checkbox checked={isPublic} onChange={handleIsPublic} />}
                    label="Include Public Space"
                />
            </div>
            <Stack style={SelectStackStyle}>
                <div className="ContentType OptionSelect">
                    <FormGroup>
                        <FormLabel sx={{ marginBottom: '1rem' }}>Content Type</FormLabel>
                        <FormControl fullWidth size="small">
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
                        <FormLabel sx={{ marginBottom: '1rem' }}>Duration</FormLabel>
                        <FormControl fullWidth size="small">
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
            <div className="DetailSearchButtons">
                {/* <IconButton variant="text">
                    <Loading />
                    <span>Reset Option</span>
                </IconButton> */}
                <Button variant="text" startIcon={<Loading />}>
                    Reset Option
                </Button>
                <ButtonBaseFrame
                    title="Search"
                    loadingPosition="start"
                    width={'160px'}
                    isLoading={false}
                    isOutlined={false}
                    colorType={ColorTypes.BLUE}
                />
            </div>
        </div>
    );

    return (
        <BaseFrame
            title={'Detail Search'}
            icon={<Filter size={'32'} color={'#3E7BFA'} />}
            isOpen={isOpen}
            onClick={onClose}
            contents={renderContents}
            width={'700px'}
        />
    );
}

export default DetailSearchModal;
