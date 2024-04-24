import * as React from 'react';
import { formatNumber } from '../../../utils/numberFormatter';
import '../Style/Common.css';
import {
    Box,
    TableBody,
    TableHead,
    TableRow,
    TableCell,
    TableSortLabel,
    TableContainer,
    Table as MUITable,
} from '@mui/material';
import UserAvatar from '../Info/UserAvatar';
import { visuallyHidden } from '@mui/utils';
import Pagination from '../ETC/Pagination';
import * as types from '../types';

const columnEllipsis = {
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    maxWidth: '50px',
};

function Table(props) {
    const {
        actions,
        data,
        onRowClick,
        onDoubleClick,
        selectedRow,
        columnList,
        page,
        onPageChange,
        onChangeSort,
    } = props;
    const [order, setOrder] = React.useState(types.ASC);
    const [orderBy, setOrderBy] = React.useState(null);

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === types.ASC;
        const sortOrder = isAsc ? types.DESC : types.ASC;
        setOrder(sortOrder);
        setOrderBy(property);
        onChangeSort(property, sortOrder);
    };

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
                                key={column.name}
                                align={column.align}
                                style={{
                                    minWidth: column.minWidth,
                                    maxWidth: column.maxWidth,
                                    width: column.width,
                                    color: 'white',
                                }}
                                sortDirection={orderBy === column.name ? order : false}
                            >
                                <TableSortLabel
                                    active={orderBy === column.name}
                                    direction={orderBy === column.name ? order : types.ASC}
                                    onClick={createSortHandler(column.name)}
                                >
                                    {column.label}
                                    {orderBy === column.name ? (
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
        switch (column.name) {
            case 'creator':
                return (
                    <TableCell key={column.name} align="center">
                        <div className="AvatarFrame">
                            <UserAvatar
                                user={{
                                    first_name: item.first_name,
                                    last_name: item.last_name,
                                    profile_url: item.profile_url,
                                }}
                                size={32}
                            />
                        </div>
                    </TableCell>
                );
            case 'size':
                return (
                    <TableCell key={column.name} align="center">
                        {formatSize(item.size)}
                    </TableCell>
                );

            default:
                return (
                    <TableCell key={column.name} align={column.align} sx={columnEllipsis}>
                        {isNaN(item[column.name]) || column.name === 'title' || !item[column.name]
                            ? item[column.name]
                            : formatNumber(item[column.name], 1)}
                    </TableCell>
                );
        }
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
                        {data &&
                            data.map((item, index) => {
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
                                        selected={isItemSelected}
                                    >
                                        {columnList.map(column => {
                                            return renderDataCell(item, column);
                                        })}
                                        {actions && (
                                            <TableCell>{isItemSelected && actions}</TableCell>
                                        )}
                                    </TableRow>
                                );
                            })}
                    </TableBody>
                </MUITable>
            </TableContainer>
            {page.totalPage > 0 && <Pagination page={page} onChangePage={onPageChange} />}
        </div>
    );
}

export default React.memo(Table);
// export default Table;
