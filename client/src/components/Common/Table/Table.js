import { Tooltip } from '@mui/material';
import * as React from 'react';
import { Avatar } from '@mui/material';
import numberFormatter from '../../../utils/numberFormatter';
import '../Style/Common.css';
import {
    Box,
    TablePagination,
    TableBody,
    TableHead,
    TableRow,
    TableCell,
    TableSortLabel,
    TableContainer,
    Table as MUITable,
} from '@mui/material';

import { visuallyHidden } from '@mui/utils';
import * as types from './types';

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
        columnList,
        page,
        onPageChange,
        rowsPerPage,
        onRowsPerPageChange,
        viewMode,
    } = props;

    const data = tableData.data || tableData.resources;

    const [order, setOrder] = React.useState(types.ASC);
    const [orderBy, setOrderBy] = React.useState(null);

    React.useEffect(() => {
        setOrder(types.ASC);
        setOrderBy(columnList[0].id);
    }, []);

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === types.ASC;
        setOrder(isAsc ? types.DESC : types.ASC);
        setOrderBy(property);
    };

    // Avoid a layout jump when reaching the last page with empty rows.
    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - data.length) : 0;

    const renderTableHeader = props => {
        const { order, orderBy, onRequestSort, actions } = props;

        const createSortHandler = property => event => {
            onRequestSort(event, property);
        };

        return (
            <>
                <TableHead sx={{ backgroundColor: '#1890FF' }}>
                    <TableRow>
                        {columnList.map(column => (
                            <TableCell
                                key={column.id}
                                align={column.align}
                                style={{
                                    minWidth: column.minWidth,
                                    maxWidth: column.maxWidth,
                                    width: column.width,
                                    color: 'white',
                                }}
                                sortDirection={orderBy === column.id ? order : false}
                            >
                                <TableSortLabel
                                    active={orderBy === column.id}
                                    direction={orderBy === column.id ? order : types.ASC}
                                    onClick={createSortHandler(column.id)}
                                >
                                    {column.label}
                                    {orderBy === column.id ? (
                                        <Box component="span" sx={visuallyHidden}>
                                            {order === types.DESC ? types.DESC : types.ASC}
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
    };

    const renderDataCell = (item, column) => {
        switch (column.id) {
            case 'creator':
                return (
                    <TableCell key={column.id} align="center">
                        {renderCreator(item)}
                    </TableCell>
                );
            case 'size':
                return (
                    <TableCell key={column.id} align="center">
                        {formatSize(item.size)}
                    </TableCell>
                );

            default:
                return (
                    <TableCell key={column.id} align={column.align} sx={columnEllipsis}>
                        {isNaN(item[column.id]) || column.id === 'title' || !item[column.id]
                            ? item[column.id]
                            : numberFormatter(item[column.id], 1)}
                    </TableCell>
                );
        }
    };

    const renderCreator = data => {
        const { first_name, last_name, profile_url } = data;
        return profile_url ? (
            <Tooltip title={`${first_name} ${last_name}`}>
                <Avatar
                    className={'Avatar'}
                    src={`/image/1384ee40-0910-4f98-95c9-75e9dd278a2e/1384ee40-0910-4f98-95c9-75e9dd278a2e.png`}
                    // src={`/${profile_url}`}
                    sx={{ width: 24, height: 24, margin: 'auto' }}
                />
            </Tooltip>
        ) : (
            <Tooltip title={`${first_name} ${last_name}`}>
                <Avatar
                    className={'Avatar'}
                    sx={{ width: 24, height: 24, fontSize: '12px', margin: 'auto' }}
                >
                    {first_name[0].toUpperCase()}
                    {last_name[0].toUpperCase()}
                </Avatar>
            </Tooltip>
        );
    };

    const formatSize = size => {
        const sizeInMb = (parseInt(size) / (1024 * 1024)).toFixed(2);
        const sizeInKb = (parseInt(size) / 1024).toFixed(2);
        if (size) {
            return <span>{sizeInKb > 1024 ? `${sizeInMb} MB` : `${sizeInKb} KB`}</span>;
        } else {
            return <span>N/A</span>;
        }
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
                    {renderTableHeader({
                        order: order,
                        orderBy: orderBy,
                        onRequestSort: handleRequestSort,
                        actions: actions,
                    })}
                    <TableBody>
                        {data
                            .slice()
                            .sort(getComparator(order, orderBy))
                            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                            .map((item, index) => {
                                const isItemSelected = isSelected(item.id);

                                return (
                                    <TableRow
                                        key={item.id}
                                        sx={
                                            isItemSelected
                                                ? {
                                                      borderLeft: '0.3em solid rgb(24, 144, 255)',
                                                  }
                                                : null
                                        }
                                        hover
                                        onClick={event => onRowClick(event, item)}
                                        onDoubleClick={() => onDoubleClick(item.id)}
                                        // tabIndex={-1}
                                        selected={isItemSelected}
                                    >
                                        {columnList.map(column => {
                                            return renderDataCell(item, column);
                                        })}
                                        {actions && (
                                            <TableCell>{isItemSelected && actions}</TableCell>
                                        )}
                                        {/* <TableCell>
                                            {isItemSelected && actions ? actions : null}
                                        </TableCell> */}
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
                rowsPerPageOptions={[5, 10, 25]}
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

export default React.memo(Table);
// export default Table;
