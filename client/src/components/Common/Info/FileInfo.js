import React from 'react';
import ContentIcon from '../Icon/ContentIcon';
import { formatDiskSize } from '../../../utils/numberFormatter';
import '../Common.css';

const FileInfo = ({type, name, size}) => {
    return (
        <div className="FileInfo">
            <div className="FileIcon">
                <ContentIcon type={type} size={24} />
            </div>

            <span className="FileName TextBold">{name}</span>
            <span className="TextGrey">{formatDiskSize(size, 2)}</span>
        </div>
    );
};

export default FileInfo;
