import { MoreVert } from '@mui/icons-material';
import { Table } from '@mui/material';
import { TableHead } from '@mui/material';
import { TableCell } from '@mui/material';
import { TableRow } from '@mui/material';
import { Menu } from '@mui/material';
import { MenuItem } from '@mui/material';
import { AvatarGroup } from '@mui/material';
import { TableBody } from '@mui/material';
import { TableContainer } from '@mui/material';
import React from 'react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { getLocalTime } from '../../../utils/getLocalTime';
import UserAvatar from '../../Common/ETC/UserAvatar';

const columnEllipsis = {
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    maxWidth: '50px',
};

function LobbyTable(props) {
    const { handleRowClick, selectedRow } = props;

    const spaces = useSelector(state => state.spaces.spaces);
    const [anchorEl, setAnchorEl] = useState(null);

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
            label: 'Created',
            maxWidth: 150,
            minWidth: 150,
            width: '20%',
            align: 'center',
        },
        {
            id: 'attendee',
            label: 'attendee',
            maxWidth: 100,
            minWidth: 100,
            width: '15%',
            align: 'center',
        },
    ];

    const handleActionClick = event => setAnchorEl(event.currentTarget);
    const handleActionClose = () => setAnchorEl(null);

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
                                {column.label}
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
                    {space['title']}
                </TableCell>
                <TableCell key={'company_name'} align={'center'} sx={columnEllipsis}>
                    {space['company_name']}
                </TableCell>
                <TableCell key={'creator'} align="center">
                    <div className="AvatarFrame">
                        <UserAvatar
                            user={{
                                first_name: space.first_name,
                                last_name: space.last_name,
                                profile_url: space.profile_url,
                            }}
                            size={24}
                        />
                    </div>
                </TableCell>
                <TableCell key={'created'} align="center">
                    {getLocalTime(space.time_create).fullDate}
                </TableCell>
                <TableCell key={'attendee'} align="center">
                    <div className="AvatarFrame">
                        <AvatarGroup>
                            {space.users.map(user => (
                                <UserAvatar user={user} size={24} />
                            ))}
                        </AvatarGroup>
                    </div>
                </TableCell>
                <TableCell key={'action'}>
                    <MoreVert onClick={handleActionClick} />
                    <Menu
                        anchorEl={anchorEl}
                        keepMounted
                        open={Boolean(anchorEl)}
                        onClose={handleActionClose}
                    >
                        <MenuItem>{'Detail'}</MenuItem>
                    </Menu>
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
        <div>
            <TableContainer>
                <Table>
                    {/* <Table sx={{ maxWidth: 1500 }}> */}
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
                                        onClick={event => handleRowClick(event, space)}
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
        </div>
    );
}

export default LobbyTable;
