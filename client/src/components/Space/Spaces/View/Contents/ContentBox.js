import * as React from 'react';
import '../../../Style/Spaces.css';
import PDF from '../../../../Common/Icon/PDFContent';
import Model from '../../../../Common/Icon/3DContent';
import NoContent from '../../../../Common/Icon/NoContent';
import GIF from '../../../../Common/Icon/GIFContent';
import PNG from '../../../../Common/Icon/PNGContent';
import JPG from '../../../../Common/Icon/JPGContent';
import ZIP from '../../../../Common/Icon/ZIPContent';
import { getLocalTime } from '../../../../../utils/getLocalTime';

const ContentBox = props => {
    const { content, onDoubleClick, onClick } = props;

    const renderContentIcon = content => {
        if (content.type === 'model') {
            return <Model size={60} />;
        }

        switch (content.extension) {
            case 'pdf':
                return <PDF size={60} />;
            case 'gif':
                return <GIF size={60} />;
            case 'png':
                return <PNG size={60} />;
            case 'jpg':
                return <JPG size={60} />;
            case 'zip':
                return <ZIP size={60} />;
            default:
                return <NoContent size={60} />;
        }
    };

    return (
        <div
            className="ContentBoxFrame"
            onClick={() => {
                onClick(content.type, content.id);
            }}
            onDoubleClick={() => onDoubleClick(content.id)}
        >
            <div className="ContentBox">{renderContentIcon(content)}</div>
            <div className="ContentTitle Body1">{content.title}</div>
            <div className="ContentCreator Caption1">{`${getLocalTime(content.time_created).fullDate}`}</div>
            <div className="ContentCreator Caption1">{content.size && `${content.size * 0.001} KB`}</div>
        </div>
    );
};

export default ContentBox;
