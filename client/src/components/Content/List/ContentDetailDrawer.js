import React from 'react';
import EmptyImage from '../../Common/Icon/EmptyImage.svg';
import PrivacyLevel from '../../Common/Icon/PrivacyLevel';
import Thumbnail from '../../Common/ETC/Thumbnail';
import { capitalizeFirstLetter, makeFullName } from '../../../utils/formatText';
import { formatDiskSize, formatNumber } from '../../../utils/numberFormatter';
import { formatLocaleTimeFromTimezone } from '../../../utils/formatTime';
import Cross from '../../Common/Button/Cross';
import ContentIcon from '../../Common/Icon/ContentIcon';
import '../Style/Contents.css';

function ContentDetailDrawer(props) {
    const {
        isOpen,
        content,
        onClose,
    } = props;
  
    const renderDetail = () => {
        if (!content) return null;
        return (
            <div className={isOpen ? 'DetaiSideLayout ShowDetail' : 'DetaiSideLayout'}>
                <div className="TitleLayout">
                    <ContentIcon type={content.type} size={24} />
                    <div className='Title TextBold' title={content.title}>{content.title}</div>
                    <button >
                        <Cross onClick={onClose}/>
                    </button>
                </div>
                <div className="BodyLayout">
                    <div className="BasicInfo">
                        <Thumbnail url={content.thumbnail_url}/>
                        <div>
                            <label className='TextBoldDark'>Description</label>
                            <textarea className='DetailTextArea Text' defaultValue={content.description ?? ''}></textarea>
                        </div>
                        <div>
                            <label className='TextBoldDark'>Privacy_level</label>
                            <div className='PrivacyLevelBox'>
                                {PrivacyLevel(content.privacy_level, 24)}
                                <span className='Text'>{capitalizeFirstLetter(content.privacy_level)}</span>
                            </div>
                        </div>
                    </div>
                    <div className="OtherInfo">
                        <label className='SemiTitle'>File Info</label>
                        <div>
                            <label className='TextBoldDark'>Type</label>
                            <span className='Text'>{capitalizeFirstLetter(content.type)}</span>
                        </div>
                        <div>
                            <label className='TextBoldDark'>Size</label>
                            <span className='Text'>{formatDiskSize(content.size, 2)}</span>
                        </div>
                        <div>
                            <label className='TextBoldDark'>Owner</label>
                            <span className='Text'>{makeFullName(content.first_name, content.last_name)}</span>
                        </div>
                        <div>
                            <label className='TextBoldDark'>Created</label>
                            <span className='Text'>{formatLocaleTimeFromTimezone(content.time_created, 'n/a')}</span>
                        </div>
                        <div>
                            <label className='TextBoldDark'>Modified</label>
                            <span className='Text'>{formatLocaleTimeFromTimezone(content.time_modified, 'not updated yet')}</span>
                        </div>
                        <div>
                            <label className='TextBoldDark'>Used</label>
                            <span className='Text'>{formatNumber(content.download_count, 0)}</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (renderDetail());
}

export default ContentDetailDrawer;
