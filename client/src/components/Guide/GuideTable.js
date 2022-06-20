import React from 'react';
import Table from '../Common/Table/Table';
import SearchBox from '../Common/ETC/SearchBox';
import BaseFrame from '../Common/SelectBox/BaseFrame';
import styles from './Style/Guide.module.css';
import { useState } from 'react';
import { fetchGuideData, fetchGuideList, resetGuideData, resetGuideList } from '../../actions';
import * as types from './type';
import { useHistory } from 'react-router';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import ViewMode from '../Common/Button/ViewMode';

const columns = [
    {
        id: 'title',
        label: 'TITLE',
        minWidth: 300,
        maxWidth: 300,
        width: '15%',
        align: 'left',
    },
    {
        id: 'description',
        label: 'DESCRIPTION',
        minWidth: 150,
        maxWidth: 150,
        width: '15%',
        align: 'center',
    },
    {
        id: 'creator',
        label: 'CREATOR',
        maxWidth: 120,
        minWidth: 120,
        align: 'center',
    },
    {
        id: 'download_count',
        label: 'DOWNLOADS',
        maxWidth: 150,
        minWidth: 150,
        align: 'center',
    },
    {
        id: 'version',
        label: 'VERSION',
        maxWidth: 150,
        minWidth: 150,
        align: 'center',
    },
    {
        id: 'privacy_level',
        label: 'PRIVACY LEVEL',
        maxWidth: 200,
        minWidth: 200,
        align: 'center',
    },
];

const GuideTable = props => {
    const history = useHistory();
    const dispatch = useDispatch();

    const [data, setData] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [selectedRow, setSelectedRow] = useState('');
    const [privacyLevel, setPrivacyLevel] = useState(types.PRIVACY_LEVEL[0].type);
    const [guideType, setGuideType] = useState(types.GUIDE_TYPE[0].type);

    useEffect(() => {
        handleTableDataFetch();
    }, []);

    const handleKeyPress = keyword => {
        setPage(0);
        handleTableDataFetch({ keyword, limit: rowsPerPage });
    };

    const handleCancel = () => {
        handleTableDataFetch({ limit: rowsPerPage });
    };

    const handlePrivacyLevel = (optionType, value) => {
        setPrivacyLevel({
            [optionType]: value,
        });
        handleTableDataFetch({ privacy_level: value, limit: rowsPerPage });
        setPage(0);
    };

    const handleGuideType = (optionType, value) => {
        setGuideType({
            [optionType]: value,
        });
        handleTableDataFetch({ type: value, limit: rowsPerPage });
        setPage(0);
    };

    const onRowSelect = index => {
        setSelectedRow(index);
    };

    const handleRowClick = (_e, dataId) => {
        if (selectedRow === dataId) return;

        onRowSelect(dataId);
        fetchGuideData(dataId);
    };

    const handleDoubleClick = id => history.push(`/guide/view/${id}`);

    const handlePageChange = (e, newPage) => setPage(newPage);

    const handleRowsPerPageChange = e => {
        setRowsPerPage(parseInt(e.target.value, 10));
        setPage(0);
        handleTableDataFetch();
    };

    const handleTableDataFetch = async ({
        type = guideType,
        privacy_level = privacyLevel,
        keyword = null,
        limit = data ? data.totalCount : rowsPerPage,
    } = {}) => {
        const request = await dispatch(
            fetchGuideList({
                type,
                privacy_level,
                keyword,
                page: 0,
                limit,
            }),
        );

        resetGuideData();
        setSelectedRow(null);

        setData({
            data: request.guides,
            page: parseInt(request.page),
            limit: parseInt(request.limit),
            totalCount: parseInt(request.total_count),
        });
    };

    return (
        <>
            <div className={styles.TableToolBar}>
                <SearchBox onKeyPress={handleKeyPress} onCancel={handleCancel} />
                <div className={styles.SelectBoxes}>
                    <BaseFrame
                        title="ALL"
                        width="130px"
                        item={types.PRIVACY_LEVEL}
                        optionType={'privacyLevel'}
                        onClick={handlePrivacyLevel}
                        activateOption={privacyLevel}
                    />
                    <BaseFrame
                        title="ALL"
                        width="130px"
                        item={types.GUIDE_TYPE}
                        optionType={'guideType'}
                        onClick={handleGuideType}
                        activateOption={guideType}
                    />
                </div>
                <ViewMode />
            </div>
            {data && (
                <Table
                    columnList={columns}
                    actions={false}
                    tableData={data}
                    onRowClick={handleRowClick}
                    onDoubleClick={handleDoubleClick}
                    onPageChange={handlePageChange}
                    onRowsPerPageChange={handleRowsPerPageChange}
                    selectedRow={selectedRow}
                    page={page}
                    rowsPerPage={rowsPerPage}
                />
            )}
        </>
    );
};

export default GuideTable;
