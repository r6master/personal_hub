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
import ButtonBaseFrame from '../../../../Common/Button/BaseFrame';
import BaseFrame from '../../../../Common/Modal/BaseFrame';
import CloudIcon from '../../../../Common/Icon/Cloud';
import SearchIcon from '../../../../Common/Icon/Search';
import Loading from '../../../../Common/Icon/Loading1';
import BaseFrameSelect from '../../../../Common/SelectBox/BaseFrame';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import '../../../Style/Spaces.css';
import {
    SelectStackStyle,
    DetailSearchCheckBoxStyle,
    resetButtonStyle,
} from '../../../Style/SpaceStyle';

function ContentsSearchModal(props) {
    const { isOpen } = props;
    const [searchOptions, setSearchOptions] = useState({
        keyword: null,
        contentType: null,
        duration: null,
        isPublic: null,
        creatorName: null,
    });
    const { keyword, isPublic, creatorName, duration, contentType } = searchOptions;

    const item = [
        { type: 'pdf', name: 'PDF' },
        { type: '3d', name: '3D Model' },
        { type: 'image', name: 'Image' },
        { type: 'video', name: 'Video' },
    ];

    const handleContentType = event => {
        setSearchOptions({
            ...searchOptions,
            contentType: event.target.value,
        });
    };

    const renderContents = (
        <>
            <div className="ContentsSearchContainer">
                <div id="ContentsSearchBox">
                    <SearchIcon size={20} color={ColorTypes.ICON_GRAY} />
                    <input></input>
                </div>
                <div class="ContentType">
                    <BaseFrameSelect item={item}/>
                </div>
            </div>
            <div className="ContentsSearchLayout">
                <ButtonBaseFrame
                    title="ResetOption"
                    width={'166px'}
                    height={'32px'}
                    isLoading={false}
                    isOutlined={false}
                    isBorderNone={true}
                    baseColor={ColorTypes.SEARCH_CROSS_GRAY}
                    onClick={null}
                    fontSize={'12px'}
                    icon={<Loading size={20} color={ColorTypes.SEARCH_CROSS_GRAY} />}
                />
                <div>
                    <ButtonBaseFrame
                        title="Search"
                        width={'166px'}
                        height={'32px'}
                        isLoading={false}
                        isOutlined={false}
                        baseColor={ColorTypes.MAINBLUE}
                        onClick={null}
                        fontSize={'12px'}
                    />
                </div>
            </div>
        </>
    );

    return (
        <BaseFrame
            title={'Contents Search'}
            icon={<CloudIcon size={34} color={ColorTypes.MAINBLUE} />}
            isOpen={isOpen}
            onClick={null}
            contents={renderContents}
            width={'759px'}
        />
    );
}

export default ContentsSearchModal;
