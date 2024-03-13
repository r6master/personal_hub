import * as React from 'react';
import { getLocalTime } from '../../../utils/getLocalTime';
import ContentIcon from '../Icon/ContentIcon';
import PrivacyLevel from '../Icon/PrivacyLevel';
import UserAvatar from './UserAvatar';
import { formatDiskSize } from '../../../utils/numberFormatter';
import { extractStyleFromColumnSettings } from '../../../utils/custom';

const ICON_SIZE = 32;

const ContentInfo = props => {
    const { mode, content, optionalColumns } = props;

    const renderOptionalColumn = column => {
        const customStyle = extractStyleFromColumnSettings(column);
        switch (column.name) {
            case 'title':
                return (
                    <div key={column.name} className="TitleBlock" style={customStyle}>
                        <ContentIcon type={content.type} size={ICON_SIZE * 0.5} />
                        <label className="TextBold TextEllipsis">{content.title}</label>
                        <PrivacyLevel level={content.privacy_level} size={ICON_SIZE * 0.5} />
                    </div>
                );
            case 'owner':
                return (
                    <UserAvatar
                        key={column.name}
                        style={customStyle}
                        user={{
                            first_name: content.first_name,
                            last_name: content.last_name,
                            profile_url: content.profile_url,
                        }}
                        size={ICON_SIZE}
                    />
                );
            case 'username':
                return (
                    <label
                        key={column.name}
                        style={customStyle}
                        className="Text"
                    >{`${content.first_name} ${content.last_name}`}</label>
                );
            case 'time_created':
                return (
                    <label key={column.name} style={customStyle} className="Text">{`${
                        getLocalTime(content.time_created).daysAgo
                    }`}</label>
                );
            case 'company_name':
                return (
                    <label key={column.name} style={customStyle} className="Text">
                        {content.company_name}
                    </label>
                );
            case 'size':
                return (
                    <label key={column.name} style={customStyle} className="Text">
                        {content.size && formatDiskSize(content.size, 1)}
                    </label>
                );

            default:
                return null;
        }
    };

    return (
        <div className="Info">{optionalColumns.map(column => renderOptionalColumn(column))}</div>
    );
};

export default ContentInfo;
