import * as React from 'react';
import '../../Style/Space.css';
import { getLocalTime } from '../../../../utils/getLocalTime';
import numberFormatter from '../../../../utils/numberFormatter';
import ContentIcon from '../../../Common/ETC/ContentIcon';

const ContentBox = props => {
    const { content, onDoubleClick, onClick, selectContent } = props;
    const [isImgError, setIsImgError] = React.useState(false);

    const renderThumbnail = () => {
        if (content.type == 'pdf') {
            console.log(1);
        }
        if (isImgError === true && !content.thumbnail_url) {
            return <ContentIcon type={content.type} size={32} />;
        } else {
            let thumbnail;

            if (content.thumbnail_url) {
                thumbnail = content.thumbnail_url;
            } else {
                if(content.type == 'image' || content.type == 'quick_capture') { 
                    thumbnail = content.url;
                }
            }

            return <img src={thumbnail} onError={() => setIsImgError(true)} />;
        }
    };

    return (
        <>
            {content && (
                <div
                    className={'ContentBoxFrame'}
                    onClick={() => {
                        onClick(content);
                    }}
                    onDoubleClick={() => onDoubleClick(content)}
                >
                    <div
                        className={
                            isImgError === false && (content.thumbnail_url || content.type === 'image' || content.type === 'quick_capture')
                                ? 'ContentBox ContentBoxWithoutBorder'
                                : 'ContentBox'
                        }
                    >
                        {renderThumbnail()}
                    </div>
                    <label
                        className={
                            selectContent && selectContent.id === content.id
                                ? 'Body2 ContentTitle ContentTitleFrameActivate'
                                : 'Body2 ContentTitle'
                        }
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
