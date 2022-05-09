import { Tooltip } from '@mui/material';
import MaterialTable from '@material-table/core';
import React from 'react';
import { Avatar, IconButton } from '@mui/material';
import { FormatListBulleted, TableView } from '@mui/icons-material';
import numberFormatter from '../../../utils/numberFormatter';
import '../Style/Common.css';

const tableStyles = {
    header: { backgroundColor: '#1890ff', color: '#ffffff' },
    table: { marginBottom: '1em', boxShadow: 'none' },
    hiddenHeader: { display: 'none ' },
};

const columnStyle = { whiteSpace: 'nowrap', overflow: 'hidden' };

function Table(props) {
    // console.count('counter');
    const { actions, components, data, onRowClick, tableRef, viewMode, selectedRow, titles } =
        props;

    const columnList = {
        TITLE: {
            title: 'TITLE',
            field: 'title',
            cellStyle: {
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                minWidth: 350,
                maxWidth: 350,
            },
        },
        DESCRIPTION: {
            title: 'DESCRIPTION',
            field: 'description',
            cellStyle: {
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                minWidth: 150,
                maxWidth: 150,
            },
            searchable: false,
        },
        CREATOR: {
            title: 'CREATOR',
            render: ({ first_name, last_name, profile_url }) =>
                profile_url ? (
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
                ),
            headerStyle: { textAlign: 'center' },
            cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
            searchable: false,
        },

        DOWNLOADS: {
            title: 'DOWNLOADS',
            render: ({ download_count }) => <span>{numberFormatter(download_count, 1)}</span>,
            headerStyle: { textAlign: 'center' },
            cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
            searchable: false,
        },
        LIKES: {
            title: 'LIKES',
            render: ({ like_count }) => <span>{numberFormatter(like_count, 1)}</span>,
            headerStyle: { textAlign: 'center' },
            cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
            searchable: false,
        },
        COMMENTS: {
            title: 'COMMENTS',
            render: ({ comment_count }) => <span>{numberFormatter(comment_count, 1)}</span>,
            headerStyle: { textAlign: 'center' },
            cellStyle: { textAlign: 'center', maxWidth: 50, minWidth: 50 },
            searchable: false,
        },
    };

    const getTableOptions = () => {
        return {
            actionsColumnIndex: -1,
            debounceInterval: 500,
            draggable: false,
            emptyRowsWhenPaging: false,
            headerStyle:
                viewMode === 'unordered-list' ? tableStyles.header : tableStyles.hiddenHeader,
            maxBodyHeight: '75vh',
            minBodyHeight: '75vh',
            pageSize: 10,
            pageSizeOptions: [5, 10, 25],
            paginationType: 'normal',
            rowStyle: handleRowStyle,
            selectedRow: null,
            search: true,
            searchFieldAlignment: 'left',
            showTitle: false,
        };
    };

    const getColumns = () => {
        const tableColumns = titles.map(title => columnList[title]);
        return tableColumns;
    };

    const handleRowStyle = rowData => {
        return {
            backgroundColor:
                rowData && rowData.tableData.id === selectedRow ? '#e6f7ff' : '#ffffff',
            borderLeft:
                rowData && rowData.tableData.id === selectedRow ? '0.3em solid #1890ff' : 'none',
        };
    };

    return (
        <div>
            {getColumns().length === titles.length && (
                <MaterialTable
                    actions={actions}
                    columns={getColumns()}
                    data={data}
                    tableRef={tableRef}
                    style={tableStyles.table}
                    options={getTableOptions()}
                    onRowClick={onRowClick}
                    components={components}
                />
            )}
        </div>
    );
}

export default Table;
