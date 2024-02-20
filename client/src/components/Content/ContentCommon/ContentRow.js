import * as React from 'react';
import './ContentCommon.css';
import { getLocalTime } from '../../../utils/getLocalTime';
import ContentIcon from '../../Common/ETC/ContentIcon';
import { formatDiskSize } from '../../../utils/numberFormatter';
import StyledTooltipItem from '../../Common/ETC/StyledTooltipItem';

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
    }, [selectContent, content]);

    return (
        <div
            className="ContentRow"
            onClick={() => {
                if (isSelected === true) onClick(null);
                else onClick(content);
            }}
            onDoubleClick={() => onDoubleClick(content)}
        >
            <div className="ContentIconBox">
                <ContentIcon type={content.type} size={32} />
            </div>
            <div className="ContentInfoBox">
                <label className='TextBold'>{content.title}</label>
                <label className='SmallTextDark'>{content.size && formatDiskSize(content.size, 1)}</label>
            </div>

            <label className='UserName TextGrey'>{`${content.first_name} ${content.last_name}`}</label>
            <label className='Date TextGrey'>{`${getLocalTime(content.time_created).daysAgo}`}</label>
        </div>
    );

    /*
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
                        <div className="ContentIconBox">
                            <ContentIcon type={content.type} size={32} />
                        </div>
                        <div className="TitleInfoFrame" style={{ color: isSelected ? '#ffffff' : '#000000' }}>
                            <StyledTooltipItem value={content.title} className="Body1 Title" />
                            {content.size && (
                                <label className="Caption1 isOverFlow TextEllipsis" style={{ color: isSelected ? '#ffffff' : '#7f7f7f' }}>
                                    {content.size && formatDiskSize(content.size, 1)}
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
    */
};

export default ContentRow;
