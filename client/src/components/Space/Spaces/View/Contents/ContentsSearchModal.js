import * as React from 'react';
import { useState } from 'react';
import ButtonBaseFrame from '../../../../Common/Button/BaseFrame';
import BaseFrame from '../../../../Common/Modal/BaseFrame';
import CloudIcon from '../../../../Common/Icon/Cloud';
import SearchIcon from '../../../../Common/Icon/Search';
import AttachmentIcon from '../../../../Common/Icon/Attachment';
import DurationIcon from '../../../../Common/Icon/Duration';
import Loading from '../../../../Common/Icon/Loading1';
import BaseFrameSelect from '../../../../Common/SelectBox/BaseFrame';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import '../../../Style/Spaces.css';
import * as types from '../../type';
import { FormControlLabel, Checkbox } from '@mui/material';

function ContentsSearchModal(props) {
    const { isOpen } = props;
    const [searchOptions, setSearchOptions] = useState({
        contentType: types.CONTENT_TYPE[0].type,
        duration: null,
    });

    const handleSelectOption = (optionType, value) => {
        setSearchOptions({
            ...searchOptions,
            [optionType]: value,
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
                    <BaseFrameSelect
                        title="Content Type"
                        width="auto"
                        height="2.25rem"
                        item={types.CONTENT_TYPE}
                        icon={<AttachmentIcon size={20} color={ColorTypes.SELECT_GRAY} />}
                        onClick={handleSelectOption}
                        optionType="contentType"
                        activateOption={searchOptions.contentType}
                    />
                    <div className="Space" />
                    <BaseFrameSelect
                        width="auto"
                        height="2.25rem"
                        title="Duration"
                        item={types.DURATION}
                        icon={<DurationIcon size={20} color={ColorTypes.SELECT_GRAY} />}
                        onClick={handleSelectOption}
                        optionType="duration"
                        activateOption={searchOptions.duration}
                    />
                    <div className='CheckboxContainer'>
                        <input type="checkbox" id="scales" name="Include Public Space" />
                        <label for="scales">Include Public Space</label>
                    </div>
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
