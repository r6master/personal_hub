import React from 'react';
import { TableHead, TableRow, TableCell } from '@mui/material';
import { TableSortLabel } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { Box } from '@mui/material';
import { useState } from 'react';
import { useEffect } from 'react';

function TableHeader(props) {
    const { order, orderBy, onRequestSort, actions, columnNames } = props;

    // const [columns, setColumns] = useState([]);

    const createSortHandler = property => event => {
        onRequestSort(event, property);
    };

    // useEffect(() => {
    //     setColumns(columnNames.map(name => columnList[name]));
    // }, []);

    const columnList = {
        title: {
            id: 'title',
            label: 'TITLE',
            minWidth: 300,
            maxWidth: 300,
            width: '15%',
        },
        description: {
            id: 'description',
            label: 'DESCRIPTION',
            minWidth: 150,
            maxWidth: 150,
            width: '15%',
        },
        creator: {
            id: 'creator',
            label: 'CREATOR',
            maxWidth: 120,
            minWidth: 120,
        },
        downloads: {
            id: 'downloads',
            label: 'DOWNLOADS',
            maxWidth: 150,
            minWidth: 150,
        },
        likes: {
            id: 'likes',
            label: 'LIKES',
            maxWidth: 100,
            minWidth: 100,
        },
        comments: {
            id: 'comments',
            label: 'COMMENTS',
            maxWidth: 100,
            minWidth: 100,
        },
    };

    const columns = columnNames.map(name => columnList[name]);
    return (
        <>
            <TableHead sx={{ backgroundColor: '#1890FF' }}>
                <TableRow>
                    {columns.map(column => (
                        <TableCell
                            key={column.id}
                            align={column.id === 'title' ? 'left' : 'center'}
                            style={{
                                minWidth: column.minWidth,
                                maxWidth: column.maxWidth,
                                width: column.width,
                                color: 'white',
                            }}
                            // style={{
                            //     top: 57,
                            //     minWidth: column.minWidth,
                            //     maxWidth: column.maxWidth,
                            //     color: 'white',
                            // }}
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
                    {actions ? <TableCell style={{ width: 10 }}></TableCell> : null}
                </TableRow>
            </TableHead>
        </>
    );
}

export default TableHeader;
