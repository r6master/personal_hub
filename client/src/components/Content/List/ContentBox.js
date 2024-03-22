import * as React from 'react';
import '../Style/Contents.css';
import styles from '../Style/Contents.module.css';
import { getLocalTime } from '../../../utils/getLocalTime';
import ContentIcon from '../../Common/Icon/ContentIcon';
import { formatDiskSize } from '../../../utils/numberFormatter';

const ContentBox = props => {
    const { content, onDoubleClick, onClick, selectContent } = props;
    const [isImgError, setIsImgError] = React.useState(false);

    const renderThumbnail = () => {
        let thumbnail = '';

        if (content.thumbnail_url) {
            thumbnail = content.thumbnail_url;
        } else {
            if (content.type === 'quick_capture' || content.type === 'image' || content.type === 'note') {
                thumbnail = content.url;
            }
        }
        if (thumbnail && isImgError === false) {
            return (
                <img className={styles.ContentThumbnail} src={thumbnail} alt="thumbnail_image" onError={() => setIsImgError(true)} />
            );
        } else {
            return (
                <div className="ContentThumbnailNone">
                    <ContentIcon type={content.type} size={40} />
                </div>
            );
        }
    };

    return (
        <>
            {content && (
                <div
                    className={styles.ContentBoxFrame}
                    onClick={() => {
                        if (selectContent && selectContent.id === content.id) onClick(null);
                        else onClick(content);
                    }}
                    onDoubleClick={() => onDoubleClick(content)}
                >
                    <div className={styles.ContentBox}>{renderThumbnail()}</div>
                    <label
                        className={
                            selectContent && selectContent.id === content.id
                                ? 'Body2 ContentTitle ContentTitleFrameActivate'
                                : 'Body2 ContentTitle'
                        }
                    >
                        {content.title}
                    </label>
                    <div className="Info Caption2">{`${
                        getLocalTime(content.time_created).fullDate
                    }`}</div>
                    <div className="Info Caption2">
                        {content.size && formatDiskSize(content.size, 1)}
                    </div>
                </div>
            )}
        </>
    );
};

export default ContentBox;
