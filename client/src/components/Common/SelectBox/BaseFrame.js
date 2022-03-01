import * as React from 'react';
import '../Style/Common.css';
import AttachmentIcon from '../Icon/Attachment';
import ChevronDownIcon from '../Icon/ChevronDown';

const BaseFrame = props => {
    return (
        <div className='BaseSelectFrame'>
            <AttachmentIcon size={24} />
            <select>
                <option selected>Contents Type</option>
                <option>3D Model</option>
                <option>3D Model</option>
                <option>3D Model</option>
                <option>3D Model</option>
            </select>
            <ChevronDownIcon size={20} />
        </div>
    );
};

export default BaseFrame;
