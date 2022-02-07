import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as ColorTypes from '../../Common/Style/ColorType';
import styles from '../Style/Space.module.css';
import { setPage, resetSpace, fetchSpaceListData } from '../../../actions';
import { Stack, InputBase, IconButton, Pagination, Button, Snackbar, Alert } from '@mui/material';
import SearchIcon from '../../Common/Icon/Search';
import DetailSearch from '../../Common/Button/DetailSearch';
import Invite from '../../Common/Button/Invite';
import Filter from '../../Common/Button/Filter';
import BaseFrameButton from '../../Common/Button/BaseFrame';
import RefreshSmallIcon from '../../Common/Icon/RefreshSmall';

import '../Style/Lobby.css';

const SearchBox = () => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);

    useEffect(() => {
        // returned function will be called on component unmount
        return () => {};
    }, []);

    return (
        <section className="SearchContainer">
            <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={1}>
                <Stack
                    className="SearchBox"
                    direction="row"
                    justifyContent="flex-start"
                    alignItems="center"
                    spacing={0}
                >
                    <div className="SearchIcon">
                        <SearchIcon size={13} />
                    </div>
                    <input
                        className="SearchInput"
                        placeholder="초대코드나 스페이스를 검색해보세요."
                    ></input>
                    <div className="DetailSearch">
                        <DetailSearch BGColor={ColorTypes.DARKGRAY} IconColor={ColorTypes.WHITE} />
                    </div>
                </Stack>
                <Invite isNew={true} />
                <Filter
                    filterColor={ColorTypes.DARKGRAY}
                    activateColor={ColorTypes.MAINBLUE}
                    disabledColor={ColorTypes.DARKGRAY}
                />
            </Stack>
            <div className="RefreshButton">
                <BaseFrameButton
                    onClick={null}
                    icon={<RefreshSmallIcon color={ColorTypes.MAINBLUE} />}
                    isOutlined={true}
                    isLoading={false}
                    width="4.813rem"
                    height="1.625rem"
                    colorType={ColorTypes.BLUE}
                    title="Refresh"
                />
            </div>
        </section>
    );
};

export default SearchBox;
