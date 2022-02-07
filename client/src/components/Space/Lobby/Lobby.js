import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styles from '../Style/Space.module.css';
import { Stack } from '@mui/material';
import SearchBox from './SearchBox';
import '../Style/Lobby.css';

const Lobby = () => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);

    useEffect(() => {
        // returned function will be called on component unmount
        return () => {};
    }, []);

    return (
        <Stack direction="column" justifyContent="flex-start" alignItems="flex-start" spacing={0}>
            <content className="TopLayout">
                <label className="Title">Spaces</label>
                <label className="SubTitle">
                    메타버스 공간에서 다양한 유저와 함께 컨텐츠를 공유할 수 있는 공간.
                </label>
                <div className="Search">
                    <SearchBox />
                </div>
            </content>
        </Stack>
    );
};

export default Lobby;
