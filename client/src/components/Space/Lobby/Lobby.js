import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styles from '../Space.module.css';
import LobbyDetailCard from './LobbyDetailCard';
import { fetchSpaceData, resetSpace } from '../../../actions';
import { Stack, Pagination } from '@mui/material';

const Lobby = () => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);

    useEffect(() => {
        dispatch(fetchSpaceData('ab3c74f3-0cf6-44d7-a922-e0257e33ec39'));
        // returned function will be called on component unmount
        return () => {
            dispatch(resetSpace());
        };
    }, [dispatch]);

    return (
        <div className={styles.MainLayout}>
            <div className={styles.ListContainer}>
                <Stack>
                    <Pagination count={10} variant="outlined" shape="rounded" />
                </Stack>
            </div>
            <div className={styles.DetailCardContainer}>
                <LobbyDetailCard />
            </div>
        </div>
    );
};

export default Lobby;
