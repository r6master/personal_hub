import { Tooltip } from '@mui/material';
import React, { useState } from 'react';
import { Avatar, IconButton } from '@mui/material';
import { FormatListBulleted, TableView } from '@mui/icons-material';
import numberFormatter from '../../../utils/numberFormatter';
import '../Style/Common.css';
import { TableContainer, Table as MUITable } from '@mui/material';
import { TableRow } from '@mui/material';
import { TableCell } from '@mui/material';
import TableHeader from './TableHeader';
import { TableBody } from '@mui/material';
import { TablePagination } from '@mui/material';
import MenuIcon from '../../ARCList/MenuIcon';

const columnEllipsis = {
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    maxWidth: '50px',
};

function descendingComparator(a, b, orderBy) {
    if (b[orderBy] < a[orderBy]) {
        return -1;
    }
    if (b[orderBy] > a[orderBy]) {
        return 1;
    }
    return 0;
}

function getComparator(order, orderBy) {
    return order === 'desc'
        ? (a, b) => descendingComparator(a, b, orderBy)
        : (a, b) => -descendingComparator(a, b, orderBy);
}

function Table(props) {
    const {
        actions,
        tableData,
        onRowClick,
        onDoubleClick,
        selectedRow,
        columnNames,
        page,
        onPageChange,
        rowsPerPage,
        onRowsPerPageChange,
    } = props;

    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('title');

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };

    // Avoid a layout jump when reaching the last page with empty rows.
    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - tableData.data.length) : 0;

    const renderDataCell = (item, columnName) => {
        switch (columnName) {
            case 'title':
                return (
                    <TableCell
                        component={'th'}
                        id={item.id}
                        key={columnName}
                        scope="row"
                        sx={columnEllipsis}
                    >
                        {item.title}
                    </TableCell>
                );

            case 'description':
                return (
                    <TableCell key={columnName} sx={columnEllipsis}>
                        {item.description}
                    </TableCell>
                );

            case 'creator':
                return (
                    <TableCell key={columnName} align="center">
                        {renderCreator(item)}
                    </TableCell>
                );

            case 'downloads':
                return (
                    <TableCell key={columnName} align="center">
                        {numberFormatter(item.download_count, 1)}
                    </TableCell>
                );
            case 'likes':
                return (
                    <TableCell key={columnName} align="center">
                        {numberFormatter(item.like_count, 1)}
                    </TableCell>
                );

            case 'comments':
                return (
                    <TableCell key={columnName} align="center">
                        {numberFormatter(item.comment_count, 1)}
                    </TableCell>
                );

            default:
                return <TableCell key={item.columnName} align="center"></TableCell>;
        }
    };

    const renderCreator = data => {
        const { first_name, last_name, profile_url } = data;

        return profile_url ? (
            <Tooltip title={`${first_name} ${last_name}`}>
                <Avatar
                    className={'Avatar'}
                    src={`/${profile_url}`}
                    sx={{ width: 24, height: 24 }}
                />
            </Tooltip>
        ) : (
            <Tooltip title={`${first_name} ${last_name}`}>
                <Avatar className={'Avatar'} sx={{ width: 24, height: 24 }}>
                    {first_name[0].toUpperCase()}
                    {last_name[0].toUpperCase()}
                </Avatar>
            </Tooltip>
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
                <MUITable sx={{ maxHeight: '75vh' }}>
                    <TableHeader
                        order={order}
                        orderBy={orderBy}
                        onRequestSort={handleRequestSort}
                        actions={actions}
                        columnNames={columnNames}
                    />
                    <TableBody>
                        {tableData.data
                            .slice()
                            .sort(getComparator(order, orderBy))
                            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                            .map((item, index) => {
                                const isItemSelected = isSelected(item.id);

                                return (
                                    <TableRow
                                        key={item.title}
                                        sx={
                                            isItemSelected
                                                ? {
                                                      borderLeft: '0.3em solid rgb(24, 144, 255)',
                                                  }
                                                : null
                                        }
                                        hover
                                        onClick={event => onRowClick(event, item.id)}
                                        onDoubleClick={() => onDoubleClick(item.id)}
                                        // tabIndex={-1}
                                        selected={isItemSelected}
                                    >
                                        {columnNames.map(name => {
                                            return renderDataCell(item, name);
                                        })}
                                        <TableCell>
                                            {isItemSelected ? <MenuIcon /> : null}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        {emptyRows > 0 && (
                            <TableRow
                                style={{
                                    height: 53 * emptyRows,
                                }}
                            >
                                <TableCell colSpan={6} />
                            </TableRow>
                        )}
                    </TableBody>
                </MUITable>
            </TableContainer>
            <TablePagination
                rowsPerPageOptions={[10, 25]}
                component="div"
                count={tableData.totalCount}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={onPageChange}
                onRowsPerPageChange={onRowsPerPageChange}
            />
        </div>
    );
}

export default Table;
