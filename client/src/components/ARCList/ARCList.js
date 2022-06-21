import React, { useState, useEffect } from 'react';
import styles from './ARCList.module.css';
import { Stack, Button } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import Table from '../Common/Table/Table';
import SearchBox from '../Common/ETC/SearchBox';
import SelectBaseFrame from '../Common/SelectBox/BaseFrame';
import ViewMode from '../Common/Button/ViewMode';
import CardView from '../Common/Card/CardView';
import DetailCardContainer from '../Common/DetailCard/DetailCardContainer';
import ARCDetailContent from './ARCDetailContent';
import { PRIVACY_LEVEL } from './type';
import {
    fetchGuideData,
    fetchGuideList,
    likeArc,
    resetGuideData,
    resetGuideLike,
    resetGuideList,
    unlikeArc,
} from '../../actions';
import {
    ThumbUpAlt as ThumbUpAltIcon,
    ThumbUpOffAlt as ThumbUpOffAltIcon,
    Download as DownloadIcon,
    ChatBubble as ChatBubbleIcon,
} from '@mui/icons-material';
import './style/ARC.css';
import MenuIcon from './MenuIcon';

const ARCList = () => {
    const columnList = [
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
            id: 'like_count',
            label: 'LIKES',
            maxWidth: 100,
            minWidth: 100,
            align: 'center',
        },
        {
            id: 'comment_count',
            label: 'COMMENTS',
            maxWidth: 100,
            minWidth: 100,
            align: 'center',
        },
    ];

    const dispatch = useDispatch();
    const history = useHistory();
    const guides = useSelector(state => state.guides);
    const guide = useSelector(state => state.guide);
    const currentUserId = useSelector(state => state.current_user.data.id);

    const [data, setData] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [selectedRow, setSelectedRow] = useState('');
    const [privacyLevel, setPrivacyLevel] = useState({
        privacy_level: 'null',
    });
    const [viewMode, setViewMode] = useState('listView');
    const [searchKeyword, setSearchKeyword] = useState('');

    useEffect(() => {
        handleTableDataFetch();
    }, []);

    useEffect(() => {
        if (guides.is_deleted) {
            handleTableDataFetch();
        }
    }, [guides.is_deleted]);

    useEffect(() => {
        if (guides.is_updated) {
            handleTableDataFetch();
        }
    }, [guides.is_updated]);

    useEffect(() => {
        if (guide) {
            handleTableDataFetch();
        }
    }, [guide.data.is_liked]);

    useEffect(() => {
        if (page !== 0) {
            handleTableDataFetch();
        }
    }, [page]);

    useEffect(() => {
        return () => {
            dispatch(resetGuideData());
            dispatch(resetGuideList());
            dispatch(resetGuideLike());
        };
    }, []);

    const handleTableDataFetch = async ({
        privacy_level = privacyLevel.privacy_level,
        keyword = null,
        limit = data ? data.totalCount : rowsPerPage,
    } = {}) => {
        const request = await dispatch(
            fetchGuideList({
                type: '3da',
                page: 0,
                privacy_level,
                keyword,
                limit,
            }),
        );
        console.count('count');
        setData({
            data: request.guides,
            page: parseInt(request.page),
            limit: parseInt(request.limit),
            totalCount: parseInt(request.total_count),
        });
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = async event => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
        await handleTableDataFetch({ keyword: searchKeyword });
    };

    const handleRowClick = async (e, dataId) => {
        if (selectedRow === dataId) return;
        await dispatch(fetchGuideData(dataId));
        setSelectedRow(dataId);
    };

    const handleDoubleClick = id => {
        history.push(`/3da/view/${id}`);
    };

    const onKeyPress = async keyword => {
        setPage(0);
        setSearchKeyword(keyword);
        handleTableDataFetch({ keyword, limit: rowsPerPage });
    };

    const handleCancel = async () => {
        handleTableDataFetch({ limit: rowsPerPage });
    };

    const handlePrivacyLevel = (optionType, value) => {
        setPrivacyLevel({
            [optionType]: value,
        });

        handleTableDataFetch({ privacy_level: value, limit: rowsPerPage });
        setPage(0);
    };

    const handleViewModeClick = () => {
        if (viewMode === 'listView') {
            setViewMode('cardView');
        } else {
            setViewMode('listView');
        }
    };

    const handleCardClick = async (_e, dataId) => {
        if (selectedRow === dataId) return;
        await dispatch(fetchGuideData(dataId));
        setSelectedRow(dataId);
    };

    const renderCardActions = cardData => {
        const { download_count, like_count, comment_count, id, is_liked } = cardData;

        return (
            <>
                <Button variant="text" startIcon={<DownloadIcon />}>
                    {download_count}
                </Button>
                {is_liked ? (
                    <Button
                        variant="text"
                        startIcon={<ThumbUpAltIcon />}
                        onClick={async () => {
                            await dispatch(
                                unlikeArc({
                                    guide_id: id,
                                    user_id: currentUserId,
                                }),
                            );
                            await dispatch(resetGuideLike());
                            handleTableDataFetch();
                        }}
                    >
                        {like_count}
                    </Button>
                ) : (
                    <Button
                        variant="text"
                        startIcon={<ThumbUpOffAltIcon />}
                        onClick={async () => {
                            await dispatch(
                                likeArc({
                                    guide_id: id,
                                    user_id: currentUserId,
                                }),
                            );
                            await dispatch(resetGuideLike());
                            handleTableDataFetch();
                        }}
                    >
                        {like_count}
                    </Button>
                )}
                <Button
                    variant="text"
                    startIcon={<ChatBubbleIcon />}
                    onClick={() => history.push(`/3da/view/${id}?show_comments=true`)}
                >
                    {comment_count}
                </Button>
            </>
        );
    };

    return (
        <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
            <div className={styles.TableContainer}>
                <div className="TableToolBar">
                    <SearchBox onKeyPress={onKeyPress} onCancel={handleCancel} />
                    <div className="ToolBarRight">
                        {PRIVACY_LEVEL[1].type && (
                            <SelectBaseFrame
                                title="ALL"
                                width="130px"
                                // item={CONTENT_TYPE(privacy_level)}
                                item={PRIVACY_LEVEL}
                                optionType={'privacy_level'}
                                onClick={handlePrivacyLevel}
                                activateOption={privacyLevel}
                            />
                        )}
                        <ViewMode viewMode={viewMode} onClick={handleViewModeClick} />
                    </div>
                </div>

                {data &&
                    (viewMode === 'listView' ? (
                        <Table
                            tableData={data}
                            onRowClick={handleRowClick}
                            onDoubleClick={handleDoubleClick}
                            selectedRow={selectedRow}
                            columnList={columnList}
                            // actions={true}
                            actions={<MenuIcon />}
                            page={page}
                            onPageChange={handleChangePage}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                            viewMode={viewMode}
                        />
                    ) : (
                        <CardView
                            cardData={data}
                            actions={renderCardActions}
                            onClick={handleCardClick}
                            selectedCard={selectedRow}
                            page={page}
                            onPageChange={handleChangePage}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                        />
                    ))}
            </div>
            <div className={styles.DetailCardHeight}>
                <DetailCardContainer
                    title={'Detail'}
                    data={guide}
                    isContent={guide.data.id ? true : false}
                >
                    {guide && <ARCDetailContent data={guide.data} />}
                </DetailCardContainer>
            </div>
        </Stack>
    );
};

export default ARCList;
