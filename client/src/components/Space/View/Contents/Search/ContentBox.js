import * as React from 'react';
import '../../../Style/Spaces.css';
import NoContent from '../../../../Common/Icon/NoContent';
import ImageIcon from '../../../../Common/Icon/Image';
import Model3DIcon from '../../../../Common/Icon/Model3D';
import PdfIcon from '../../../../Common/Icon/Pdf';
import { getLocalTime } from '../../../../../utils/getLocalTime';
import * as types from '../../../type';
import VideoIcon from '../../../../Common/Icon/Video';
import DocumentIcon from '../../../../Common/Icon/Document';
import BundleIcon from '../../../../Common/Icon/Bundle';
import numberFormatter from '../../../../../utils/numberFormatter';

const ContentBox = props => {
    const { content, onDoubleClick, onClick, selectContent } = props;

    const renderContentIcon = content => {
        switch (content.type) {
            case types.MODEL_TOOL:
                return <Model3DIcon size={32} />;
            case types.PDF_TOOL:
                return <PdfIcon size={32} />;
            case types.IMAGE_TOOL:
                return <ImageIcon size={32} />;
            case types.VIDEO_TOOL:
                return <VideoIcon size={32} />;
            case types.PROCEDURE_TOOL:
                return <DocumentIcon size={32} />;
            case types.BUNDLE_TOOL:
                return <BundleIcon size={38} />;
            default:
                return <NoContent size={60} />;
        }
    };

    return (
        <>
            {content && (
                <div
                    className={'ContentBoxFrame'}
                    onClick={() => {
                        if (selectContent) onClick(null);
                        else onClick(content);
                    }}
                    onDoubleClick={() => onDoubleClick(content)}
                >
                    <div className="ContentBox">
                        {content.thumbnail_url ? (
                            <img src={content.thumbnail_url} />
                        ) : (
                            <div>{renderContentIcon(content)}</div>
                        )}
                    </div>
                    <label
                        className={
                            selectContent && selectContent.id === content.id
                                ? 'Body1 ContentTitle ContentTitleFrameActivate'
                                : 'Body1 ContentTitle'
                        }
                    >
                        {content.title}
                    </label>
                    <div className="Info Caption1">{`${
                        getLocalTime(content.time_created).fullDate
                    }`}</div>
                    <div className="Info Caption1">
                        {content.size && numberFormatter(content.size, 2)}
                    </div>
                </div>
            )}
        </>
    );
};

export default ContentBox;
