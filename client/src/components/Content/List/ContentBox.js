import * as React from 'react';
import '../Style/Contents.css';
import { getLocalTime } from '../../../utils/getLocalTime';
import ContentIcon from '../../Common/ETC/ContentIcon';
import numberFormatter from '../../../utils/numberFormatter';

const ContentBox = props => {
    const { content, onDoubleClick, onClick, selectContent } = props;
    const [isImgError, setIsImgError] = React.useState(false);
    return (
        <>
            {content && (
                <div
                    className={'ContentBoxFrame'}
                    onClick={() => {
                        if (selectContent && selectContent.id === content.id) onClick(null);
                        else onClick(content);
                    }}
                    onDoubleClick={() => onDoubleClick(content)}
                >
                    <div className="ContentBox">
                        {isImgError === false && (content.thumbnail_url || ((content.type === 'image' || content.type === 'quick_capture') && content.url)) ?
                            <img src={content.thumbnail_url ? content.thumbnail_url : content.url} alt="thumbnail_image" onError={() => setIsImgError(true)} />
                            :
                            <div className="ContentThumbnailNone">
                                <ContentIcon type={content.type} size={40} />
                            </div>
                        }
                    </div>
                    <label
                        className={'Body2 ContentTitle ' + (
                            selectContent && selectContent.id === content.id
                                ? 'Body2 ContentTitle ContentTitleFrameActivate'
                                : 'Body2 ContentTitle'
                        )}
                    >
                        {content.title}
                    </label>
                    <div className="Info Caption2">{`${getLocalTime(content.time_created).fullDate
                        }`}</div>
                    <div className="Info Caption2">
                        {content.size && numberFormatter(content.size, 2)}
                    </div>
                </div>
            )}
        </>
    );
};

export default ContentBox;
