import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as ColorTypes from '../../Common/Style/ColorType';
import styles from '../Style/Space.module.css';
import { setPage, resetSpace, fetchSpaceListData } from '../../../actions';
import { Stack, InputBase, IconButton, Pagination, Button, Snackbar, Alert } from '@mui/material';
import SearchIcon from '../../Common/Icon/Search';

import Invite from '../../Common/Button/Invite';
import Filter from '../../Common/Button/Filter';
import BaseFrameButton from '../../Common/Button/BaseFrame';
import RefreshSmallIcon from '../../Common/Icon/RefreshSmall';
import DetailSearch from '../../Common/Button/DetailSearch';

import '../Style/Lobby.css';

const SearchBox = props => {
    const { onSortClick, onRefreshClick, onKeyPress, onDetailSearchClick, onDetailSearchSubmit } =
        props;
    const [keyword, setKeyword] = useState('');

    useEffect(() => {
        return () => {
            setKeyword('');
        };
    }, []);

    const handleChange = event => {
        setKeyword(event.target.value);
    };

    const handleKeyPress = e => {
        if (keyword === '' || keyword === null) return;

        if (e.key === 'Enter') {
            onKeyPress(keyword);
            setKeyword('');
        }
    };

    return (
        <div className="SearchContainer">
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
                        onKeyPress={handleKeyPress}
                        onChange={handleChange}
                        value={keyword}
                    ></input>
                    <DetailSearch
                        BGColor={ColorTypes.DARKGRAY}
                        IconColor={ColorTypes.WHITE}
                        onClick={onDetailSearchClick}
                    />
                </Stack>
                <Invite isNew={true} />
                <Filter
                    filterColor={ColorTypes.DARKGRAY}
                    activateColor={ColorTypes.MAINBLUE}
                    disabledColor={ColorTypes.DARKGRAY}
                    onSortClick={onSortClick}
                />
            </Stack>
            <div className="RefreshButton">
                <BaseFrameButton
                    onClick={onRefreshClick}
                    icon={<RefreshSmallIcon color={ColorTypes.MAINBLUE} />}
                    isOutlined={true}
                    isLoading={false}
                    width="4.813rem"
                    height="1.625rem"
                    colorType={ColorTypes.BLUE}
                    title="Refresh"
                />
            </div>
        </div>
    );
};

export default SearchBox;
