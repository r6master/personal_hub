import * as React from 'react';
import '../../../Style/Spaces.css';
import ImageIcon from '../../../../Common/Icon/Image';
import Model3DIcon from '../../../../Common/Icon/Model3D';
import PdfIcon from '../../../../Common/Icon/Pdf';
import { getLocalTime } from '../../../../../utils/getLocalTime';
import * as types from '../../../type';
import VideoIcon from '../../../../Common/Icon/Video';
import DocumentIcon from '../../../../Common/Icon/Document';
import BundleIcon from '../../../../Common/Icon/Bundle';
import { Tooltip } from '@mui/material';
import numberFormatter from '../../../../../utils/numberFormatter';

const ContentRow = props => {
    const { content, onClick, selectContent, onDoubleClick } = props;

    const renderContentIcon = content => {
        switch (content.type) {
            case types.MODEL_TOOL:
                return <Model3DIcon size={48} />;
            case '3da':
                return <Model3DIcon size={48} />;
            case types.PDF_TOOL:
                return <PdfIcon size={48} />;
            case types.IMAGE_TOOL:
                return <ImageIcon size={48} />;
            case types.VIDEO_TOOL:
                return <VideoIcon size={48} />;
            case types.PROCEDURE_TOOL:
                return <DocumentIcon size={48} />;
            case types.CHECKLIST_TOOL:
                return <DocumentIcon size={48} />;
            case types.BUNDLE_TOOL:
                return <BundleIcon size={38} />;
            default:
                return <div style={{ width: '36px', height: '36px' }}></div>;
        }
    };

    return (
        <>
            {content && (
                <div
                    className={
                        selectContent && selectContent.id === content.id
                            ? 'ContentRowFrame Active'
                            : 'ContentRowFrame'
                    }
                    onClick={() => {
                        if (selectContent) onClick(null);
                        else onClick(content);
                    }}
                    onDoubleClick={() => onDoubleClick(content)}
                >
                    <div>
                        {renderContentIcon(content)}
                        <div className="TitleInfoFrame">
                            <Tooltip title={content.title}>
                                <label className="Title Body1">{content.title}</label>
                            </Tooltip>
                            {content.size && (
                                <label className="Caption1">
                                    {content.size && numberFormatter(content.size, 2)}
                                </label>
                            )}
                        </div>
                    </div>
                    <div className="InfoFrame">
                        <label className="Name Caption1">{`${content.first_name} ${content.last_name}`}</label>
                        <label className="Date Caption1">{`${
                            getLocalTime(content.time_created).daysAgo
                        }`}</label>
                    </div>
                </div>
            )}
        </>
    );
};

export default ContentRow;
