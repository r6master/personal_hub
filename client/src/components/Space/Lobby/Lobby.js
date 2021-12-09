import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styles from '../Space.module.css';
import LobbyDetailCard from './LobbyDetailCard';
import { setPage, resetSpace, fetchSpaceListData, fetchSpaceData } from '../../../actions';
import SearchIcon from '@mui/icons-material/Search';
import { Stack, InputBase, IconButton, Pagination, Button, Snackbar, Alert } from '@mui/material';
import SpaceCard from './LobbyCard';
import { JoinButtonStyle, CreateButtonStyle } from '../SpaceStyle';
import AddSpaceModal from '../../Modals/AddSpaceModal';
import { useHistory } from 'react-router-dom';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';

const Lobby = () => {
    const dispatch = useDispatch();
    const history = useHistory();
    const spaces = useSelector(state => state.spaces);
    const [keyword, setKeyword] = useState();
    const [isCreate, setIsCreate] = useState(false);
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    useEffect(() => {
        dispatch(fetchSpaceListData(true, 6, 0, null));
        // returned function will be called on component unmount
        return () => {
            dispatch(resetSpace());
        };
    }, [dispatch]);

    const handleChangePage = (event, page) => {
        dispatch(fetchSpaceListData(true, 6, page - 1, null));
        setPage(page);
    };

    const onChangeSearch = event => {
        setKeyword(event.target.value);
    };

    const onClickSearch = () => {
        dispatch(
            fetchSpaceListData(
                true,
                6,
                spaces.current_page,
                JSON.stringify([{ keyword: keyword }]),
            ),
        );
    };

    const handleOpenCreateModal = () => {
        setIsCreate(true);
    };

    const handleCloseCreateModal = () => {
        setIsCreate(false);
    };

    const handleClickJoin = async() => {
        const request = await axios.get(
            `/api/resource_download_url?download_request_info=[{"type":"user", "id":"1384ee40-0910-4f98-95c9-75e9dd278a2e"}]`,
            authorizeRequest(),
        );

        if (spaces.space === null){
            setNotification({ open: true, message: 'No space selected', type: 'error' });
            return;
        }

        const is_success = dispatch(fetchSpaceData(spaces.space.id));
        if (is_success) {
            console.log('join');
            history.push(`/space/view/${spaces.space.id}`);
        }
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    return (
        <div className={styles.MainLayout}>
            <div className={styles.ListContainer}>
                <Stack>
                    <div className={styles.SearchBox}>
                        <InputBase
                            sx={{ ml: 1, flex: 1 }}
                            placeholder="Search Space"
                            inputProps={{ 'aria-label': 'search space' }}
                            onChange={onChangeSearch}
                        />
                        <IconButton sx={{ p: '10px' }} aria-label="search" onClick={onClickSearch}>
                            <SearchIcon />
                        </IconButton>
                        <Button
                            variant="outlined"
                            style={CreateButtonStyle}
                            onClick={handleOpenCreateModal}
                        >
                            Create
                        </Button>
                        <Button
                            variant="outlined"
                            style={JoinButtonStyle}
                            onClick={handleClickJoin}
                        >
                            Join
                        </Button>
                    </div>
                    <div>
                        {spaces.spaces !== null &&
                            spaces.spaces.spaces.map(element => {
                                return (
                                    <div className={styles.ListCard}>
                                        <SpaceCard
                                            id={element.id}
                                            thumbnail_url={element.thumbnail_url}
                                            title={element.title}
                                            is_public={element.is_public}
                                            time_start={element.time_start}
                                            address={element.address}
                                            description={element.description}
                                            type={element.type}
                                        />
                                    </div>
                                );
                            })}
                        {spaces.spaces !== null && (
                            <Pagination
                                count={
                                    spaces.spaces.total_count % spaces.spaces.view_count > 0
                                        ? parseInt(
                                              spaces.spaces.total_count / spaces.spaces.view_count,
                                          ) + 1
                                        : parseInt(
                                              spaces.spaces.total_count / spaces.spaces.view_count,
                                          )
                                }
                                onChange={handleChangePage}
                                variant="outlined"
                                shape="rounded"
                            />
                        )}
                    </div>
                </Stack>
            </div>
            <div className={styles.DetailCardContainer}>
                <LobbyDetailCard />
            </div>
            <AddSpaceModal visible={isCreate} onClose={handleCloseCreateModal} />
            <Snackbar
                open={notification.open}
                autoHideDuration={6000}
                onClose={handleNotificationClose}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert
                    onClose={handleNotificationClose}
                    severity={notification.type}
                    sx={{ width: '100%' }}
                >
                    {notification.message}
                </Alert>
            </Snackbar>
        </div>
    );
};

export default Lobby;
