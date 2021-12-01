import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styles from '../Space.module.css';
import LobbyDetailCard from './LobbyDetailCard';
import {
    fetchSpaceData
} from '../../../actions';

const Lobby = () => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);

    useEffect(() => {
        dispatch(fetchSpaceData('ab3c74f3-0cf6-44d7-a922-e0257e33ec39'));
    }, []);

    return (
        <div className={styles.MainLayout}>
            <div className={styles.ListContainer}>
            </div>
            <div className={styles.DetailCardContainer}>
                {spaces.space !== null &&<LobbyDetailCard/>}
            </div>
        </div>
    );
};

export default Lobby;
