import {
    Button,
    Checkbox,
    FormControl,
    FormControlLabel,
    FormGroup,
    FormLabel,
    InputAdornment,
    MenuItem,
    Select,
    Stack,
    TextField,
} from '@mui/material';
import React, { useEffect } from 'react';
import { useState } from 'react';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import BaseFrame from '../../Common/Modal/BaseFrame';
import Filter from '../../Common/Icon/Filter2';
import Loading from '../../Common/Icon/Loading1';
import * as ColorTypes from '../../Common/Style/ColorType';
import '../Style/Spaces.css';
import { SelectStackStyle, DetailSearchCheckBoxStyle, resetButtonStyle } from '../Style/SpaceStyle';

function DetailSearchModal(props) {
    const { isOpen, onClose, onDetailSearchSubmit } = props;
    const [searchOptions, setSearchOptions] = useState({
        keyword: null,
        contentType: null,
        duration: null,
        isPublic: null,
        creatorName: null,
    });
    const { keyword, isPublic, creatorName, duration, contentType } = searchOptions;

    const handleClose = () => {
        resetOptions();
        onClose();
    };

    const validateName = keyword => {
        if (keyword) {
            const isName = keyword.startsWith('@');
            return isName;
        }
    };

    const handleKeyword = event => {
        setSearchOptions({
            ...searchOptions,
            keyword: event.target.value,
        });
    };

    const handleIsPublic = () => {
        setSearchOptions({
            ...searchOptions,
            isPublic: !searchOptions.isPublic,
        });
    };

    const handleDuration = event => {
        setSearchOptions({
            ...searchOptions,
            duration: event.target.value,
        });
    };

    const handleContentType = event => {
        setSearchOptions({
            ...searchOptions,
            contentType: event.target.value,
        });
    };

    const handleDetailSearchSubmit = () => {
        if (!keyword && !contentType && !duration && !isPublic && !creatorName) {
            onClose();
        } else {
            onDetailSearchSubmit(searchOptions);

            resetOptions();
            onClose();
        }
    };

    const handleKeyPress = event => {
        if (validateName(searchOptions.keyword) && event.key === 'Enter') {
            setSearchOptions({
                ...searchOptions,
                keyword: null,
                creatorName: searchOptions.keyword.slice(1),
            });
            console.log(keyword);
        }
    };

    const resetOptions = () => {
        setSearchOptions({
            keyword: null,
            creatorName: null,
            contentType: null,
            duration: null,
            isPublic: null,
        });
    };

    const renderContents = (
        <div className="DetailSearchContainer" onKeyDown={handleKeyPress}>
            <div className="DetailSearchBox">
                <TextField
                    placeholder={'File name, Creator name, etc'}
                    size="small"
                    fullWidth
                    value={keyword || ''}
                    onChange={handleKeyword}
                    InputProps={
                        creatorName
                            ? {
                                  startAdornment: (
                                      <InputAdornment position="start">
                                          <span className="CreatorName">{`@${creatorName}`}</span>
                                      </InputAdornment>
                                  ),
                              }
                            : null
                    }
                />
                <FormControlLabel
                    style={DetailSearchCheckBoxStyle}
                    className="DetailSearchCheckBox"
                    control={
                        <Checkbox
                            size="small"
                            checked={isPublic}
                            onChange={handleIsPublic}
                            sx={{ color: '#1876D2', padding: 'unset' }}
                        />
                    }
                    label="Include Public Space"
                />
            </div>
            <Stack style={SelectStackStyle}>
                <div className="ContentType OptionSelect">
                    <FormGroup>
                        <FormLabel sx={{ marginBottom: '.3rem' }}>Content Type</FormLabel>
                        <FormControl fullWidth size="small">
                            <Select
                                onChange={handleContentType}
                                value={contentType || ''}
                                displayEmpty
                            >
                                <MenuItem value={''}>
                                    <em className="MenuItem">None</em>
                                </MenuItem>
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
                        <FormLabel sx={{ marginBottom: '.3rem' }}>Duration</FormLabel>
                        <FormControl fullWidth size="small">
                            <Select onChange={handleDuration} value={duration || ''} displayEmpty>
                                {/* Time value in minitues */}
                                <MenuItem value={''}>
                                    <em className="MenuItem">None</em>
                                </MenuItem>
                                <MenuItem value={30}>30 Minutes</MenuItem>
                                <MenuItem value={60}>1 Hour</MenuItem>
                                <MenuItem value={180}>3 Hours</MenuItem>
                                <MenuItem value={360}>6 Hours</MenuItem>
                            </Select>
                        </FormControl>
                    </FormGroup>
                </div>
            </Stack>
            <div className="DetailSearchButtons">
                <Button
                    variant="text"
                    onClick={resetOptions}
                    startIcon={<Loading size={20} />}
                    style={resetButtonStyle}
                >
                    Reset Option
                </Button>
                <ButtonBaseFrame
                    title="Search"
                    width={'160px'}
                    isLoading={false}
                    isOutlined={false}
                    colorType={ColorTypes.BLUE}
                    onClick={handleDetailSearchSubmit}
                />
            </div>
        </div>
    );

    return (
        <BaseFrame
            title={'Detail Search'}
            icon={<Filter size={'32'} color={'#3E7BFA'} />}
            isOpen={isOpen}
            onClick={handleClose}
            contents={renderContents}
            width={'700px'}
        />
    );
}

export default DetailSearchModal;
