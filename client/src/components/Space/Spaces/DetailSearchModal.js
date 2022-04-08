import {
    Button,
    Checkbox,
    FormControlLabel,
    InputAdornment,
    Stack,
    TextField,
} from '@mui/material';
import React, { useEffect } from 'react';
import { useState } from 'react';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import SelectBaseFrame from '../../Common/SelectBox/BaseFrame';
import BaseFrame from '../../Common/Modal/BaseFrame';
import Filter from '../../Common/Icon/Filter2';
import Loading from '../../Common/Icon/Loading1';
import '../Style/Spaces.css';
import { SelectStackStyle, DetailSearchCheckBoxStyle, resetButtonStyle } from '../Style/SpaceStyle';
import Search from '../../Common/Icon/Search';
import AttachmentIcon from '../../Common/Icon/Attachment';
import * as ColorTypes from '../../Common/Style/ColorType';
import * as types from '../Spaces/type';
import Duration from '../../Common/Icon/Duration';

function DetailSearchModal(props) {
    const { isOpen, onClose, onDetailSearchSubmit } = props;
    const [options, setOptions] = useState({
        keyword: null,
        contentType: null,
        duration: null,
        isPublic: null,
        creatorName: null,
    });
    const { keyword, isPublic, creatorName, duration, contentType } = options;
    const [searchOptions, setSearchOptions] = useState({
        contentType: types.CONTENT_TYPE[0].type,
        duration: types.DURATION[0].type,
    });

    useEffect(() => {
        console.log(options);
    }, [options]);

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
        setOptions({
            ...options,
            keyword: event.target.value,
        });
    };

    const handleIsPublic = () => {
        setOptions({
            ...options,
            isPublic: !options.isPublic,
        });
    };

    const handleDuration = (optionType, value) => {
        setSearchOptions({
            ...searchOptions,
            [optionType]: value,
        });

        setOptions({
            ...options,
            duration: value,
        });
    };

    const handleType = (optionType, value) => {
        setSearchOptions({
            ...searchOptions,
            [optionType]: value,
        });

        setOptions({
            ...options,
            contentType: value,
        });
    };

    const handleDetailSearchSubmit = () => {
        if (!keyword && !contentType && !duration && !isPublic && !creatorName) {
            onClose();
        } else {
            onDetailSearchSubmit(options);
            resetOptions();
            onClose();
        }
    };

    const handleKeyPress = event => {
        if (validateName(options.keyword) && event.key === 'Enter') {
            setOptions({
                ...options,
                keyword: null,
                creatorName: options.keyword.slice(1),
            });
        }
    };

    const resetOptions = () => {
        setSearchOptions({
            contentType: types.CONTENT_TYPE[0].type,
            duration: types.DURATION[0].type,
        });
        setOptions({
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
                    className={'DetailSearchInputField'}
                    size="small"
                    fullWidth
                    value={keyword || ''}
                    onChange={handleKeyword}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search size={20} color={ColorTypes.ICON_GRAY} />
                                {creatorName ? (
                                    <span className="CreatorName">{`@${creatorName}`}</span>
                                ) : null}
                            </InputAdornment>
                        ),
                    }}
                />
            </div>
            <Stack style={SelectStackStyle}>
                <SelectBaseFrame
                    title="Content Type"
                    width="160px"
                    height="2.25rem"
                    item={types.CONTENT_TYPE}
                    icon={<AttachmentIcon size={20} color={ColorTypes.SELECT_GRAY} />}
                    onClick={handleType}
                    optionType="contentType"
                    activateOption={searchOptions.contentType}
                />
                <SelectBaseFrame
                    title="Duration"
                    width="160px"
                    height="2.25rem"
                    item={types.DURATION}
                    icon={<Duration size={20} color={ColorTypes.SELECT_GRAY} />}
                    onClick={handleDuration}
                    optionType="duration"
                    activateOption={searchOptions.duration}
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
