import * as React from 'react';
import { getLocalTime } from '../../../utils/getLocalTime';
import { extractStyleFromColumnSettings } from '../../../utils/custom';
import PrivacyLevel from '../Icon/PrivacyLevel';
import UserAvatar from './UserAvatar';
import UserAvatarGroup from './UserAvatarGroup';
import { debounce } from 'lodash';
import useDisplay from '../../../utils/CustomHooks/useDisplay';

const ICON_SIZE = 32;

const SpaceInfo = props => {
    const { mode, space, optionalColumns } = props;
    const FONT_WIDTH = 9;
    const { display } = useDisplay();

    const groupsRef = React.useRef(null);

    const [groups, setGroups] = React.useState('');

    const debouncedResizeGroupsInfo = debounce(() => {
        if (groupsRef.current && space.groups) {
            const groups = groupsRef.current;
            const groupsInfo = space.groups?.toString();
            const groupsWidth = groups.offsetWidth;

            if (groupsInfo.length * FONT_WIDTH > groupsWidth) {
                setGroups(groupsInfo.substring(0, Math.floor(groupsWidth / FONT_WIDTH)) + '...');
            } else {
                setGroups(groupsInfo);
            }
        }
    }, 300);

    React.useEffect(() => {
        window.addEventListener('resize', debouncedResizeGroupsInfo);

        return () => {
            window.removeEventListener('resize', debouncedResizeGroupsInfo);
        };
    }, []);

    const renderOptionalColumn = column => {
        if (display === 'mobile' && column.name === 'groups') return;

        const customStyle = extractStyleFromColumnSettings(column);
        switch (column.name) {
            case 'title':
                return (
                    <div key={column.name} className="TitleBlock" style={customStyle}>
                        <label className="TextBold TextEllipsis">{space.title}</label>
                        <PrivacyLevel level={space.privacy_level} size={ICON_SIZE * 0.5} />
                    </div>
                );
            case 'creator':
                return (
                    <UserAvatar
                        key={column.name}
                        style={customStyle}
                        user={{
                            first_name: space.creator.first_name,
                            last_name: space.creator.last_name,
                            profile_url: space.creator.profile_url,
                        }}
                        size={ICON_SIZE}
                    />
                );
            case 'users':
                return (
                    <UserAvatarGroup
                        style={customStyle}
                        key={column.name}
                        users={space.users}
                        size={ICON_SIZE}
                        maxCnt={5}
                    />
                );
            case 'time_created':
                return (
                    <label key={column.name} className="Text" style={customStyle}>{`${
                        getLocalTime(space.time_created).daysAgo
                    }`}</label>
                );
            case 'company_name':
                return (
                    <label key={column.name} className="Text" style={customStyle}>
                        {space.company_name}
                    </label>
                );
            case 'groups':
                return (
                    <label
                        key={column.name}
                        className="Text TextEllipsis"
                        style={customStyle}
                        ref={groupsRef}
                        title={space.groups?.toString()}
                    >
                        {groups}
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

export default SpaceInfo;
