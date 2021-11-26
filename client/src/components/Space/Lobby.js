import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styles from './Space.module.css';
import LobbyDetailCard from './LobbyDetailCard';

const Lobby = () => {
    return (
        <div className={styles.MainLayout}>
            <div className={styles.ListContainer}>
            </div>
            <div className={styles.DetailCardContainer}>
            <LobbyDetailCard/>
            </div>
            
        </div>
    );
};

export default Lobby;
