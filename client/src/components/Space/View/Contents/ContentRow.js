import * as React from 'react';
import '../../Style/Space.css';
import { getLocalTime } from '../../../../utils/getLocalTime';
import { Tooltip } from '@mui/material';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import numberFormatter from '../../../../utils/numberFormatter';

import StyledTooltipItem from '../../../Common/ETC/StyledTooltipItem';

const ContentRow = props => {
    const { content, onClick, selectContent, onDoubleClick } = props;
    // const [isImgError, setIsImgError] = React.useState(false);
    const [isSelected, setIsSelected] = React.useState(false);

    React.useEffect(() => {
        if (selectContent && selectContent.id === content.id) {
            setIsSelected(true);
        } else {
            setIsSelected(false);
        }
    }, [selectContent, content])

    return (
        <div className="ContentRowContainer">
            {content && (
                <div
                    className={'ContentRowFrame ' + (isSelected ? 'Active' : '')}
                    onClick={() => {
                        if (isSelected === true) onClick(null);
                        else onClick(content);
                    }}
                    onDoubleClick={() => onDoubleClick(content)}
                >
                    <div className="TitleInfoContainer">
                        {/* {isImgError === false && (content.thumbnail_url || (content.type === 'image' && content.url)) ?
                            <div className="ContentRowThumbnailBox">
                                <img src={content.type === 'image' ? content.url : content.thumbnail_url} alt="thumbnail_image" style={{ maxWidth: '32px', maxHeight: '32px' }} onError={() => setIsImgError(true)} />
                            </div>
                            : */}
                        <div className="ContentIconBox">
                            <ContentIcon type={content.type} size={32} />
                        </div>
                        {/* } */}
                        <div className="TitleInfoFrame" style={{ color: isSelected ? '#ffffff' : '#000000' }}>
                            <StyledTooltipItem value={content.title} className="Body1 Title" />
                            {content.size && (
                                <label className="Caption1 isOverFlow TextEllipsis" style={{ color: isSelected ? '#ffffff' : '#7f7f7f' }}>
                                    {content.size && numberFormatter(content.size, 2)}
                                </label>
                            )}
                        </div>
                    </div>
                    <div className="InfoFrame" style={{ color: isSelected ? '#ffffff' : '#7f7f7f' }}>
                        <StyledTooltipItem value={`${content.first_name} ${content.last_name}`} className="Name Caption1" />
                        <StyledTooltipItem value={`${getLocalTime(content.time_created).daysAgo}`} className="Date Caption1" />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ContentRow;
