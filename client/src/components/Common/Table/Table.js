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

function createData(title, description, creator, downloads, likes, comments) {
    return {
        title,
        description,
        creator,
        downloads,
        likes,
        comments,
    };
}

const rows = [
    createData('Cupcake', 305, 3.7, 67, 4.3, 1),
    createData('Donut', 452, 25.0, 51, 4.9, 0),
    createData('Eclair', 262, 16.0, 24, 6.0, 0),
    createData('Frozen yoghurt', 159, 6.0, 24, 4.0, 0),
];

// const tableStyles = {
//     header: { backgroundColor: '#1890ff', color: '#ffffff' },
//     table: { marginBottom: '1em', boxShadow: 'none' },
//     hiddenHeader: { display: 'none ' },
// };

// const columnStyle = { whiteSpace: 'nowrap', overflow: 'hidden' };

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
    // console.count('counter');
    const { actions, components, data, onRowClick, tableRef, viewMode, selectedRow, titles } =
        props;

    const [tableData, setTableData] = useState([]);
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState('calories');
    const [selected, setSelected] = useState('');
    // const [isSelected, setIsSelected] = useState({});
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

    const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;

    useEffect(async () => {
        const ARCData = await data();
        setTableData(ARCData.data);
    }, []);

    useEffect(() => {
        console.log(tableData);
    }, [tableData]);

    useEffect(() => {
        console.log(selected);
    }, [selected]);

    // const columns = [
    //     {
    //         id: 'title',
    //         label: 'TITLE',
    //         textOverflow: 'ellipsis',
    //         whiteSpace: 'nowrap',
    //         overflow: 'hidden',
    //         minWidth: 350,
    //         maxWidth: 350,
    //         options: {
    //             filter: true,
    //             sort: true,
    //         },
    //     },
    //     {
    //         id: 'description',
    //         label: 'DESCRIPTION',

    //         textOverflow: 'ellipsis',
    //         whiteSpace: 'nowrap',
    //         overflow: 'hidden',
    //         minWidth: 150,
    //         maxWidth: 150,
    //         searchable: false,
    //         options: {
    //             filter: true,
    //             sort: true,
    //         },
    //     },
    //     {
    //         id: 'creator',
    //         label: 'CREATOR',
    //         render: ({ first_name, last_name, profile_url }) =>
    //             profile_url ? (
    //                 <Tooltip title={`${first_name} ${last_name}`}>
    //                     <Avatar className={'Avatar'} src={`/${profile_url}`} size={24} />
    //                 </Tooltip>
    //             ) : (
    //                 <Tooltip title={`${first_name} ${last_name}`}>
    //                     <Avatar className={'Avatar'} size={24}>
    //                         {first_name[0].toUpperCase()}
    //                         {last_name[0].toUpperCase()}
    //                     </Avatar>
    //                 </Tooltip>
    //             ),
    //         // headerStyle: { textAlign: 'center' },
    //         textAlign: 'center',
    //         maxWidth: 50,
    //         minWidth: 50,
    //         searchable: false,
    //         options: {
    //             filter: true,
    //             sort: true,
    //         },
    //     },

    //     {
    //         id: 'downloads',
    //         label: 'DOWNLOADS',
    //         render: ({ download_count }) => <span>{numberFormatter(download_count, 1)}</span>,
    //         // headerStyle: { textAlign: 'center' },
    //         textAlign: 'center',
    //         maxWidth: 50,
    //         minWidth: 50,
    //         searchable: false,
    //     },
    //     {
    //         id: 'likes',
    //         label: 'LIKES',
    //         render: ({ like_count }) => <span>{numberFormatter(like_count, 1)}</span>,
    //         // headerStyle: { textAlign: 'center' },
    //         textAlign: 'center',
    //         maxWidth: 50,
    //         minWidth: 50,
    //         searchable: false,
    //         options: {
    //             filter: true,
    //             sort: true,
    //         },
    //     },
    //     {
    //         id: 'comments',
    //         label: 'COMMENTS',
    //         render: ({ comment_count }) => <span>{numberFormatter(comment_count, 1)}</span>,
    //         // headerStyle: { textAlign: 'center' },
    //         textAlign: 'center',
    //         maxWidth: 50,
    //         minWidth: 50,
    //         searchable: false,
    //         options: {
    //             filter: true,
    //             sort: true,
    //         },
    //     },
    // ];

    // const columnList = {
    //     TITLE: {
    //         title: 'TITLE',
    //         field: 'title',
    //         cellStyle: {
    //             textOverflow: 'ellipsis',
    //             whiteSpace: 'nowrap',
    //             overflow: 'hidden',
    //             minWidth: 350,
    //             maxWidth: 350,
    //         },
    //     },
    //     DESCRIPTION: {
    //         title: 'DESCRIPTION',
    //         field: 'description',
    //         cellStyle: {
    //             textOverflow: 'ellipsis',
    //             whiteSpace: 'nowrap',
    //             overflow: 'hidden',
    //             minWidth: 150,
    //             maxWidth: 150,
    //         },
    //         searchable: false,
    //     },
    //     CREATOR: {
    //         title: 'CREATOR',
    //         render: ({ first_name, last_name, profile_url }) =>
    //             profile_url ? (
    //                 <Tooltip title={`${first_name} ${last_name}`}>
    //                     <Avatar className={'Avatar'} src={`/${profile_url}`} size={24} />
    //                 </Tooltip>
    //             ) : (
    //                 <Tooltip title={`${first_name} ${last_name}`}>
    //                     <Avatar className={'Avatar'} size={24}>
    //                         {first_name[0].toUpperCase()}
    //                         {last_name[0].toUpperCase()}
    //                     </Avatar>
    //                 </Tooltip>
    //             ),
    //         headerStyle: { textAlign: 'center' },
    //         cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
    //         searchable: false,
    //     },

    //     DOWNLOADS: {
    //         title: 'DOWNLOADS',
    //         render: ({ download_count }) => <span>{numberFormatter(download_count, 1)}</span>,
    //         headerStyle: { textAlign: 'center' },
    //         cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
    //         searchable: false,
    //     },
    //     LIKES: {
    //         title: 'LIKES',
    //         render: ({ like_count }) => <span>{numberFormatter(like_count, 1)}</span>,
    //         headerStyle: { textAlign: 'center' },
    //         cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
    //         searchable: false,
    //     },
    //     COMMENTS: {
    //         title: 'COMMENTS',
    //         render: ({ comment_count }) => <span>{numberFormatter(comment_count, 1)}</span>,
    //         headerStyle: { textAlign: 'center' },
    //         cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
    //         searchable: false,
    //     },
    // };

    // const getTableOptions = () => {
    //     return {
    //         actionsColumnIndex: -1,
    //         debounceInterval: 500,
    //         draggable: false,
    //         emptyRowsWhenPaging: false,
    //         headerStyle:
    //             viewMode === 'unordered-list' ? tableStyles.header : tableStyles.hiddenHeader,
    //         maxBodyHeight: '75vh',
    //         minBodyHeight: '75vh',
    //         pageSize: 10,
    //         pageSizeOptions: [5, 10, 25],
    //         paginationType: 'normal',
    //         rowStyle: handleRowStyle,
    //         selectedRow: null,
    //         search: true,
    //         searchFieldAlignment: 'left',
    //         showTitle: false,
    //     };
    // };

    // const getColumns = () => {
    //     const tableColumns = titles.map(title => columnList[title]);
    //     return tableColumns;
    // };

    const renderCreator = data => {
        const { first_name, last_name, profile_url } = data;

        return profile_url ? (
            <Tooltip title={`${first_name} ${last_name}`}>
                <Avatar className={'Avatar'} src={`/${profile_url}`} size={24} />
            </Tooltip>
        ) : (
            <Tooltip title={`${first_name} ${last_name}`}>
                <Avatar className={'Avatar'} size={24}>
                    {first_name[0].toUpperCase()}
                    {last_name[0].toUpperCase()}
                </Avatar>
            </Tooltip>
        );
    };

    const handleRowStyle = rowData => {
        return {
            backgroundColor:
                rowData && rowData.tableData.id === selectedRow ? '#e6f7ff' : '#ffffff',
            borderLeft:
                rowData && rowData.tableData.id === selectedRow ? '0.3em solid #1890ff' : 'none',
        };
    };

    // const handleClick = (event, id) => {

    //     setSelected(id);
    // };

    // const isSelected = name => selected.indexOf(name) !== -1;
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
                    />
                    <TableBody>
                        {tableData
                            .slice()
                            .sort(getComparator(order, orderBy))
                            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                            .map((item, index) => {
                                const isItemSelected = isSelected(item.title);
                                const labelId = index;

                                return (
                                    <TableRow
                                        hover
                                        onClick={event => onRowClick(event, item.title)}
                                        // tabIndex={-1}
                                        key={labelId}
                                        selected={isItemSelected}
                                    >
                                        <TableCell
                                            component={'th'}
                                            id={index}
                                            scope="row"
                                            padding="none"
                                        >
                                            {item.title}
                                        </TableCell>
                                        <TableCell align="center">{item.description}</TableCell>
                                        <TableCell align="center">{renderCreator(item)}</TableCell>
                                        <TableCell align="center">{item.download_count}</TableCell>
                                        <TableCell align="center">{item.like_count}</TableCell>
                                        <TableCell align="center">{item.comment_count}</TableCell>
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
                count={tableData.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
            />
        </div>
    );
}

export default Table;
