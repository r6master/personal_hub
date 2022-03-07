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
import axios from 'axios';
import { authorizeRequest } from '../../../../../utils/token';
import useFetch from '../../../../../utils/CustomHooks/useFetch';
import FileIcon from '../../../../Common/Icon/File';

const ContentBox = props => {
    const {content, onDoubleClick} = props;

    return (
        <div className="ContentBoxFrame" onDoubleClick={()=>onDoubleClick(content.id)}>
            <div className="ContentBox">
                <FileIcon size={60} />
                <div className="ContentExtension">{content.extension && content.extension.toUpperCase()}</div>
            </div>
            <div className="ContentTitle">{content.title}</div>
            <div className="ContentCreator">{`${content.first_name} ${content.last_name}`}</div>
        </div>
    );
};

export default ContentBox;
