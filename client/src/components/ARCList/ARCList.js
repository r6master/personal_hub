import React from 'react';
import ARCTable from './ARCTable';
import ARCDetailCard from './ARCDetailCard';
import styles from './ARCList.module.css';
import { Stack } from '@mui/material';
import { FormControl, MenuItem, Select, Tooltip } from '@material-ui/core';
import Table from '../Common/Table/Table';
import { MTableBody, MTableBodyRow, MTableToolbar } from 'material-table';
import { Avatar, IconButton } from '@mui/material';
import { FormatListBulleted, TableView } from '@mui/icons-material';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRef } from 'react';
import { fetchGuideData, fetchGuideList, resetGuideData } from '../../actions';
import { useHistory } from 'react-router';
import Loader from '../Loader';
import ARCCard from './ARCCard';
import { useEffect } from 'react';
import { useCallback } from 'react';

const ARCList = () => {
    const titles = ['TITLE', 'DESCRIPTION', 'CREATOR', 'DOWNLOADS', 'LIKES', 'COMMENTS'];
    console.count('counter');
    const dispatch = useDispatch();
    const history = useHistory();
    const tableRef = useRef();
    const privacy_level = useSelector(state => state.privacy_level);
    const [selectedRow, setSelectedRow] = useState('');
    const [viewMode, setViewMode] = useState('unordered-list');
    const [privacyLevel, setPrivacyLevel] = useState('');
    const [data, setData] = useState(null);
    const guides = useSelector(state => state.guides);
    const guide = useSelector(state => state.guide);

    // const PRIVACY_LEVEL = [
    //     { type: 'null', name: 'ALL' },
    //     { type: privacy_level.public, name: 'PUBLIC' },
    //     { type: privacy_level.company, name: 'COMPANY' },
    //     { type: privacy_level.group, name: 'GROUP' },
    //     { type: privacy_level.private, name: 'PRIVATE' },
    // ];

    // useEffect(() => {
    //     handleRowSelect(null);
    // }, [guides.length]);

    // useEffect(async () => {
    //     await handleTableDataFetch();
    // }, [guides.is_deleted]);

    // useEffect(() => {
    //     tableRef.current.onQueryChange();
    // }, [guide.data.is_liked]);

    // useEffect(() => {
    //     resetGuideData();
    //     handleRowSelect(null);
    // }, [privacyLevel]);

    useEffect(async () => {
        await handleTableDataFetch();
    }, [guides.data.length]);

    const handleTableDataFetch = async () => {
        // if (tableRef.current.state.data.length - 1 === 0) {
        //     if (query.page !== 0) {
        //         query.page = query.page - 1;
        //     }
        // }

        const request = await dispatch(
            fetchGuideList({
                type: '3da',
                privacy_level: privacyLevel,
                keyword: null,
                page: 0,
                limit: 10,
                // keyword: query.search,
                // page: query.page,
                // limit: query.pageSize,
            }),
        );

        setData({
            data: request.guides,
            page: parseInt(request.page),
            limit: parseInt(request.limit),
            totalCount: parseInt(request.total_count),
        });
    };

    // const handleTableDataFetch = async () => {
    //     // if (tableRef.current.state.data.length - 1 === 0) {
    //     //     if (query.page !== 0) {
    //     //         query.page = query.page - 1;
    //     //     }
    //     // }

    //     const request = await dispatch(
    //         fetchGuideList({
    //             type: '3da',
    //             privacy_level: privacyLevel,
    //             keyword: null,
    //             page: 0,
    //             limit: 10,
    //             // keyword: query.search,
    //             // page: query.page,
    //             // limit: query.pageSize,
    //         }),
    //     );

    //     return {
    //         data: request.guides,
    //         page: parseInt(request.page),
    //         limit: parseInt(request.limit),
    //         totalCount: parseInt(request.total_count),
    //     };
    // };

    // const handleViewMode = () => {
    //     if (viewMode === 'unordered-list') {
    //         setViewMode('table');
    //     } else {
    //         setViewMode('unordered-list');
    //     }
    // };

    // const handleRowClick = async (_e, data) => {
    //     if (selectedRow === data.tableData.id) {
    //         return;
    //     }
    //     await dispatch(fetchGuideData(data.id));
    //     handleRowSelect(data.tableData.id);
    // };

    // const handleRowSelect = index => {
    //     setSelectedRow(index);
    // };

    // // const handlePrivacyLevel = (optionType, value) => {
    // //     setPrivacyLevel({ [optionType]: value });
    // //     tableRef.current.state.query.page = 0;
    // //     tableRef.current.onQueryChange();
    // // };

    // const handlePrivacyLevel = event => {
    //     setPrivacyLevel(event.target.value);
    //     tableRef.current.state.query.page = 0;
    //     tableRef.current.onQueryChange();
    // };

    // const getTableComponents = () => {
    //     return {
    //         OverlayLoading: props => <Loader {...props} delay={500} height="100%" />,
    //         Row: props => (
    //             <MTableBodyRow {...props} onDoubleClick={() => handleDoubleClick(props.data.id)} />
    //         ),
    //         Body: props => {
    //             if (viewMode === 'unordered-list') {
    //                 return <MTableBody {...props} />;
    //             }
    //             // if (this.props.guides.data.length === 0) {
    //             //     return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
    //             // }
    //             return guides.data.map(data => (
    //                 <ARCCard
    //                     key={data.id}
    //                     data={data}
    //                     selectedRow={selectedRow}
    //                     onRowClick={handleRowClick}
    //                     onDoubleClick={handleDoubleClick}
    //                 />
    //             ));
    //         },
    //         Toolbar: props => (
    //             <div className={styles.Toolbar}>
    //                 <MTableToolbar {...props} />
    //                 <div>
    //                     <FormControl
    //                         sx={{ m: 1, minWidth: 160, size: 'medium', variant: 'outlined' }}
    //                     >
    //                         <Select
    //                             value={privacyLevel}
    //                             onChange={handlePrivacyLevel}
    //                             displayEmpty
    //                             inputProps={{ 'aria-label': 'Without label' }}
    //                         >
    //                             <MenuItem value="">All</MenuItem>
    //                             <MenuItem value={privacy_level.public}>PUBLIC</MenuItem>
    //                             <MenuItem value={privacy_level.company}>COMPANY</MenuItem>
    //                             <MenuItem value={privacy_level.group}>GROUP</MenuItem>
    //                             <MenuItem value={privacy_level.private}>PRIVATE</MenuItem>
    //                         </Select>
    //                     </FormControl>
    //                     {/* <SelectFrame
    //                         title="ALL"
    //                         width="160px"
    //                         height="2.25rem"
    //                         item={PRIVACY_LEVEL}
    //                         onClick={handlePrivacyLevel}
    //                         optionType="privacyLevel"
    //                         activateOption={privacyLevel.privacyLevel}
    //                     /> */}

    //                     <Tooltip title={viewMode === 'unordered-list' ? 'Card View' : 'List View'}>
    //                         <IconButton
    //                             className={styles.ViewModeBtn}
    //                             size="large"
    //                             icon={viewMode === 'unordered-list' ? 'table' : 'unordered-list'}
    //                             onClick={handleViewMode}
    //                         >
    //                             {viewMode === 'unordered-list' ? (
    //                                 <TableView />
    //                             ) : (
    //                                 <FormatListBulleted />
    //                             )}
    //                         </IconButton>
    //                     </Tooltip>
    //                 </div>
    //             </div>
    //         ),
    //     };
    // };

    // const handleDoubleClick = id => {
    //     history.push(`/3da/view/${id}`);
    // };

    const handleRowClick = async (e, dataId) => {
        await dispatch(fetchGuideData(dataId));
        setSelectedRow(dataId);
    };

    return (
        <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
            <div className={styles.TableContainer}>
                {data && (
                    <Table
                        // data={handleTableDataFetch}
                        data={data.data}
                        onRowClick={handleRowClick}
                        selectedRow={selectedRow}
                        columnNames={[
                            'title',
                            'description',
                            'creator',
                            'downloads',
                            'likes',
                            'comments',
                        ]}
                        // tableRef={tableRef}
                        // viewMode={viewMode}
                        // selectedRow={selectedRow}
                    />
                )}
            </div>
            <div className={styles.DetailCardHeight}>
                <ARCDetailCard />
            </div>
        </Stack>
    );
};

export default ARCList;
