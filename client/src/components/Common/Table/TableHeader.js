import React from 'react';
import { TableHead, TableRow, TableCell } from '@mui/material';
import { TableSortLabel } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { Box } from '@mui/material';

function TableHeader(props) {
    const { order, orderBy, onRequestSort } = props;

    const createSortHandler = property => event => {
        onRequestSort(event, property);
    };

    const columns = [
        {
            id: 'title',
            label: 'TITLE',
            // textOverflow: 'ellipsis',
            // whiteSpace: 'nowrap',
            // overflow: 'hidden',
            minWidth: 250,
            maxWidth: 250,
            options: {
                filter: true,
                sort: true,
            },
        },
        {
            id: 'description',
            label: 'DESCRIPTION',
            numeric: true,
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            minWidth: 150,
            maxWidth: 150,
            searchable: false,
            options: {
                filter: true,
                sort: true,
            },
        },
        {
            id: 'creator',
            label: 'CREATOR',
            numeric: true,
            // render: ({ first_name, last_name, profile_url }) =>
            //     profile_url ? (
            //         <Tooltip title={`${first_name} ${last_name}`}>
            //             <Avatar className={'Avatar'} src={`/${profile_url}`} size={24} />
            //         </Tooltip>
            //     ) : (
            //         <Tooltip title={`${first_name} ${last_name}`}>
            //             <Avatar className={'Avatar'} size={24}>
            //                 {first_name[0].toUpperCase()}
            //                 {last_name[0].toUpperCase()}
            //             </Avatar>
            //         </Tooltip>
            //     ),
            // headerStyle: { textAlign: 'center' },
            textAlign: 'center',
            maxWidth: 50,
            minWidth: 50,
            searchable: false,
            options: {
                filter: true,
                sort: true,
            },
        },

        {
            id: 'downloads',
            label: 'DOWNLOADS',
            numeric: true,
            // headerStyle: { textAlign: 'center' },
            textAlign: 'center',
            maxWidth: 50,
            minWidth: 50,
            searchable: false,
        },
        {
            id: 'likes',
            label: 'LIKES',
            numeric: true,
            // headerStyle: { textAlign: 'center' },
            textAlign: 'center',
            maxWidth: 50,
            minWidth: 50,
            searchable: false,
            options: {
                filter: true,
                sort: true,
            },
        },
        {
            id: 'comments',
            label: 'COMMENTS',
            numeric: true,
            // headerStyle: { textAlign: 'center' },
            textAlign: 'center',
            maxWidth: 50,
            minWidth: 50,
            searchable: false,
            options: {
                filter: true,
                sort: true,
            },
        },
    ];

    return (
        <>
            <TableHead sx={{ backgroundColor: '#1890FF' }}>
                <TableRow>
                    {columns.map(column => (
                        <TableCell
                            key={column.id}
                            style={{ top: 57, minWidth: column.minWidth, color: 'white' }}
                            sortDirection={orderBy === column.id ? order : false}
                        >
                            <TableSortLabel
                                active={orderBy === column.id}
                                direction={orderBy === column.id ? order : 'asc'}
                                onClick={createSortHandler(column.id)}
                            >
                                {column.label}
                                {orderBy === column.id ? (
                                    <Box component="span" sx={visuallyHidden}>
                                        {order === 'desc'
                                            ? 'sorted descending'
                                            : 'sorted ascending'}
                                    </Box>
                                ) : null}
                            </TableSortLabel>
                        </TableCell>
                    ))}
                </TableRow>
            </TableHead>
        </>
    );
}

export default TableHeader;
