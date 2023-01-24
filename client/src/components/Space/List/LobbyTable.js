import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
    Table,
    TableHead,
    TableCell,
    TableRow,
    AvatarGroup,
    TableBody,
    TableContainer,
} from '@mui/material';
import { setSpaceData } from '../../../actions';
import { getLocalTime } from '../../../utils/getLocalTime';
import { checkTokenExpire } from '../../../utils/auth';
import UserAvatar from '../../Common/ETC/UserAvatar';
import PrivateIcon from '../../Common/Icon/Lock';
import PublicIcon from '../../Common/Icon/Public';
import { LobbyTableStyle } from '../Style/SpaceStyle';
import MoreOption from '../../Common/Button/MoreOption';
import axios from 'axios';

const columnEllipsis = {
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    maxWidth: '50px',
    padding: '1.469rem 1.5rem',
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
        id: 'owner',
        label: 'Owner',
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

function LobbyTable(props) {
    const { onRowClick, selectedRow, onOpenSpace, onRefresh } = props;

    const dispatch = useDispatch();
    const dropBoxRef = useRef();
    const spaces = useSelector(state => state.spaces.spaces);
    const currentUser = useSelector(state => state.current_user);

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
                return <PrivateIcon color="#B8BEC5" />;
            case 'PUBLIC':
                return <PublicIcon color="#B8BEC5" />;
            default:
                return '';
        }
    };

    const handleMoreOptions = (e, space) => {
        onRowClick(e, space);
        setIsMoreOptions(!isMoreOptions);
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
                                    paddingLeft: '1.5rem',
                                    paddingTop: '1rem',
                                    paddingBottom: '0.5rem',
                                    color: '#A0ABC0',
                                    height: '48px'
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

    const renderMoreOption = (space) => {
        let result = [];
        result.push(
            <div className="DropBoxItem Body2" onClick={() => handleDetailsClick(space)}>
                details
            </div>,
        );

        if (
            currentUser.data.is_system_admin ||
            currentUser.data.is_company_admin ||
            space.creator_id === currentUser.data.id
        )
            result.push(
                <div className="DropBoxItem Body2" onClick={() => handleDeleteSpace(space)}>
                    delete
                </div>,
            );
        return result;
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
                                first_name: space.creator.first_name,
                                last_name: space.creator.last_name,
                                profile_url: space.creator.profile_url,
                            }}
                            size={36}
                        />
                    </div>
                </TableCell>
                <TableCell key={'created'} align="center">
                    {getLocalTime(space.time_created).daysAgo}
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
                                {renderMoreOption(space)}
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
            <TableContainer sx={{ overflowX: 'unset', overflowY: 'auto',  minHeight: '540px', maxHeight: '651px' }}>
                <Table stickyHeader sx={LobbyTableStyle} size={'small'}>
                    {renderTableHeader(columnList)}
                    <TableBody>
                        {spaces &&
                            spaces.map(space => {
                                const isItemSelected = isSelected(space.id);
                                return (
                                    <TableRow
                                        key={space.id}
                                        hover
                                        onClick={event => handleSpaceClick(event, space)}
                                        selected={isItemSelected}
                                        className="LobbyTableRow"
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
