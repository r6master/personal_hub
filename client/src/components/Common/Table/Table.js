import { Tooltip } from '@mui/material';
import MaterialTable from '@material-table/core';
import React from 'react';
import { Avatar, IconButton } from '@mui/material';
import { FormatListBulleted, TableView } from '@mui/icons-material';
import numberFormatter from '../../../utils/numberFormatter';
import '../Style/Common.css';
import { TableContainer, Table as MUITable } from '@mui/material';
import { TableHead } from '@mui/material';
import { TableRow } from '@mui/material';
import { TableCell } from '@mui/material';
import TableHeader from './TableHeader';
import { useState } from 'react';
import { TableBody } from '@mui/material';
import { useEffect } from 'react';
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
    const { actions, components, data, onRowClick, tableRef, viewMode, selectedRow, columnNames } =
        props;

    const [tableData, setTableData] = useState([]);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('calories');
    const [selected, setSelected] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);

    const handleRequestSort = (event, property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = event => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    // const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;
    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - data.length) : 0;

    // useEffect(async () => {
    //     // const ARCData = await data();
    //     // setTableData(ARCData.data);
    //     // setTableData(data.data);
    //     setTableData(data);
    //     console.log(data);
    // }, []);

    // useEffect(() => {
    //     console.log(tableData);
    // }, [tableData]);

    const renderDataCell = (item, columnName) => {
        switch (columnName) {
            case 'title':
                return (
                    <TableCell component={'th'} id={item.id} scope="row" sx={columnEllipsis}>
                        {item.title}
                    </TableCell>
                );

            case 'description':
                return <TableCell sx={columnEllipsis}>{item.description}</TableCell>;

            case 'creator':
                return <TableCell align="center">{renderCreator(item)}</TableCell>;

            case 'downloads':
                return (
                    <TableCell align="center">{numberFormatter(item.download_count, 1)}</TableCell>
                );
            case 'likes':
                return <TableCell align="center">{numberFormatter(item.like_count, 1)}</TableCell>;

            case 'comments':
                return (
                    <TableCell align="center">{numberFormatter(item.comment_count, 1)}</TableCell>
                );

            default:
                return <TableCell align="center"></TableCell>;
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
                <MUITable>
                    <TableHeader
                        order={order}
                        orderBy={orderBy}
                        onRequestSort={handleRequestSort}
                        actions={true}
                        columnNames={columnNames}
                    />
                    <TableBody>
                        {data
                            .slice()
                            .sort(getComparator(order, orderBy))
                            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                            .map((item, index) => {
                                const isItemSelected = isSelected(item.id);
                                const labelId = index;

                                return (
                                    <TableRow
                                        key={labelId}
                                        hover
                                        onClick={event => onRowClick(event, item.id)}
                                        // tabIndex={-1}
                                        selected={isItemSelected}
                                        sx={
                                            isItemSelected
                                                ? {
                                                      backgroundColor: '#e6f7ff',
                                                      borderLeft: '0.3em solid rgb(24, 144, 255)',
                                                  }
                                                : null
                                        }
                                    >
                                        {columnNames.map(name => {
                                            return renderDataCell(item, name);
                                        })}
                                        <TableCell align="center">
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
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={data.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
            />
        </div>
    );
}

export default Table;
