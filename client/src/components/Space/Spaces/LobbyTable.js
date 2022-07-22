import { MoreVert } from '@mui/icons-material';
import { Box, Table } from '@mui/material';
import { TableHead } from '@mui/material';
import { TableCell } from '@mui/material';
import { TableRow } from '@mui/material';
import { Menu } from '@mui/material';
import { MenuItem } from '@mui/material';
import { AvatarGroup } from '@mui/material';
import { TableBody } from '@mui/material';
import { TableContainer } from '@mui/material';
import React from 'react';
import { useEffect } from 'react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { setSpaceData } from '../../../actions';
import { getLocalTime } from '../../../utils/getLocalTime';
import UserAvatar from '../../Common/ETC/UserAvatar';
import PrivateIcon from '../../Common/Icon/Lock';
import PublicIcon from '../../Common/Icon/Public';
import { LobbyTableStyle } from '../Style/SpaceStyle';
import MoreOption from '../../Common/Button/MoreOption';
import { useRef } from 'react';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
const columnEllipsis = {
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    maxWidth: '50px',
};

function LobbyTable(props) {
    const { onRowClick, selectedRow, onOpenSpace, onRefresh } = props;

    const dispatch = useDispatch();
    const dropBoxRef = useRef();
    const spaces = useSelector(state => state.spaces.spaces);

    const [isMoreOptions, setIsMoreOptions] = useState(false);

    useEffect(() => {
        if (isMoreOptions) {
            document.addEventListener('click', handleClickOutside);
        }
        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, [isMoreOptions]);

    const handleClickOutside = e => {
        if (dropBoxRef.current && !dropBoxRef.current.contains(e.currentTarget)) {
            setIsMoreOptions(false);
        }
    };

    const columnList = [
        {
            id: 'title',
            label: 'Title',
            minWidth: 300,
            maxWidth: 300,
            width: '27%',
            align: 'left',
        },
        {
            id: 'company',
            label: 'Company',
            minWidth: 150,
            maxWidth: 150,
            width: '23%',
            align: 'center',
        },
        {
            id: 'creator',
            label: 'Creator',
            maxWidth: 80,
            minWidth: 100,
            width: '15%',
            align: 'center',
        },
        {
            id: 'created',
            label: 'Created at',
            maxWidth: 150,
            minWidth: 150,
            width: '15%',
            align: 'center',
        },
        {
            id: 'attendee',
            label: 'Attendee',
            maxWidth: 100,
            minWidth: 100,
            width: '15%',
            align: 'center',
        },
        {
            id: '',
            label: '',
            maxWidth: 50,
            minWidth: 50,
            width: '5%',
            align: 'center',
        },
    ];

    const handleSpaceClick = (e, space) => {
        onRowClick(e, space);
        onOpenSpace();
        dispatch(setSpaceData(space));
    };

    const handleDetailsClick = space => {
        onOpenSpace();
        dispatch(setSpaceData(space));
        setIsMoreOptions(false);
    };

    const handleDeleteSpace = async space => {
        const request = await axios.put(
            `/api/space_quit?space_id=${space.id}`,
            { space_id: space.id },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;
        if (is_success) {
            onRefresh();
        }
        setIsMoreOptions(false);
    };

    const checkSpacePrivacy = privacyLevel => {
        switch (privacyLevel) {
            case 'PRIVATE':
                return <PrivateIcon />;
            case 'PUBLIC':
                return <PublicIcon />;
            default:
                return '';
        }
    };

    const handleMoreOptions = (e, space) => {
        onRowClick(e, space);
        setIsMoreOptions(!isMoreOptions);
    };

    const formatTimeCreated = timeCreated => {
        const localTime = getLocalTime(timeCreated);
        const daysPassed = localTime.daysAgo.split(' ')[0];

        if (localTime.minutesAgo)
            return localTime.minutesAgo === 1 ? '1 minute' : `${localTime.minutesAgo} minutes`;

        if (localTime.hoursAgo)
            return localTime?.hoursAgo === 1 ? '1 hour' : `${localTime?.hoursAgo} hours`;

        if (daysPassed > 30) {
            // 1년이 지나면 연도 표시
            const longDate = new Date(Date.parse(localTime.fullDate))
                .toDateString()
                .split(' ')
                .splice(1, 3);

            if (daysPassed > 365) return longDate.join(' ');

            return longDate.splice(0, 2).join(' ');
        }

        if (daysPassed >= 7) {
            return daysPassed / 7 === 1 ? '1 week ago' : `${Math.floor(daysPassed / 7)} weeks ago`;
        }

        return localTime.daysAgo;
    };

    const renderTableHeader = columnList => {
        return (
            <>
                <TableHead>
                    <TableRow>
                        {columnList.map(column => (
                            <TableCell
                                key={column.id}
                                align={column.align}
                                style={{
                                    minWidth: column.minWidth,
                                    maxWidth: column.maxWidth,
                                    width: column.width,
                                    padding: '1rem 2rem',
                                    color: '#A0ABC0',
                                }}
                            >
                                <span className="Body2">{column.label}</span>
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
            </>
        );
    };

    const renderTableCell = space => {
        return (
            <>
                <TableCell key={'title'} align={'left'} sx={columnEllipsis}>
                    <div className="TableCellContent">
                        <span className="TableCellTitle Body1">{space['title']}</span>
                        <div className="PrivacyIcon">{checkSpacePrivacy(space.privacy_level)}</div>
                    </div>
                </TableCell>
                <TableCell key={'company_name'} align={'center'} sx={columnEllipsis}>
                    <span className="Body1">{space['company_name']}</span>
                </TableCell>
                <TableCell key={'creator'} align="center">
                    <div className="AvatarFrame">
                        <UserAvatar
                            user={{
                                first_name: space.first_name,
                                last_name: space.last_name,
                                profile_url: space.profile_url,
                            }}
                            size={36}
                        />
                    </div>
                </TableCell>
                <TableCell key={'created'} align="center">
                    {formatTimeCreated(space.time_create)}
                </TableCell>
                <TableCell key={'attendee'} align="center">
                    <div className="AvatarFrame">
                        <AvatarGroup max={4}>
                            {space.users.map(user => (
                                <UserAvatar key={user.id} user={user} size={36} />
                            ))}
                        </AvatarGroup>
                    </div>
                </TableCell>
                <TableCell key={'action'} onClick={e => e.stopPropagation()}>
                    {/* <MoreVert onClick={e => handleActionClick(e, space)} /> */}
                    <div className="MoreOption" style={{ position: 'relative' }}>
                        <MoreOption
                            isOpenOption={isMoreOptions}
                            onClick={e => handleMoreOptions(e, space)}
                        />
                        <div
                            className={
                                isMoreOptions && selectedRow === space.id
                                    ? 'OptionDropDown'
                                    : 'OptionDropDownNone'
                            }
                            style={{
                                left: '-103px',
                                top: '39px',
                            }}
                        >
                            <div className="DropBox" ref={dropBoxRef}>
                                <div
                                    className="DropBoxItem Body2"
                                    onClick={() => handleDetailsClick(space)}
                                >
                                    details
                                </div>
                                <div
                                    className="DropBoxItem Body2"
                                    onClick={() => handleDeleteSpace(space)}
                                >
                                    delete
                                </div>
                            </div>
                        </div>
                    </div>
                </TableCell>
            </>
        );
    };

    const isSelected = id => {
        if (selectedRow === id) {
            return true;
        }
    };

    return (
        <>
            <TableContainer sx={{ overflowX: 'unset' }}>
                <Table sx={LobbyTableStyle}>
                    {renderTableHeader(columnList)}
                    <TableBody>
                        {spaces &&
                            spaces.map(space => {
                                const isItemSelected = isSelected(space.id);
                                return (
                                    <TableRow
                                        key={space.id}
                                        sx={
                                            isItemSelected
                                                ? {
                                                      borderLeft: '0.3em solid rgb(24, 144, 255)',
                                                  }
                                                : null
                                        }
                                        hover
                                        onClick={event => handleSpaceClick(event, space)}
                                        //   onDoubleClick={() => onDoubleClick(item.id)}
                                        selected={isItemSelected}
                                    >
                                        {renderTableCell(space)}
                                    </TableRow>
                                );
                            })}
                    </TableBody>
                </Table>
            </TableContainer>
        </>
    );
}

export default LobbyTable;
