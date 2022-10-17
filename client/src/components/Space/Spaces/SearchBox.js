import React, { useEffect, useState } from 'react';
import * as ColorTypes from '../../Common/Style/ColorType';
import { Stack } from '@mui/material';
import SearchIcon from '../../Common/Icon/Search';
import Invite from '../../Common/Button/Invite';
import Filter from '../../Common/Button/Filter';
import BaseFrameButton from '../../Common/Button/BaseFrame';
import RefreshSmallIcon from '../../Common/Icon/RefreshSmall';
import DetailSearch from '../../Common/Button/DetailSearch';
import '../Style/Spaces.css';

const SearchBox = props => {
    const {
        onFilterOpenClick,
        onFilterClick,
        onSortClick,
        onRefreshClick,
        onKeyPress,
        onDetailSearchClick,
        onFilterInviteClick,
        isOpenFilter,
        isInviteFilter,
        sortKey,
        sortOrder,
        inviteCount,
    } = props;
    const [keyword, setKeyword] = useState('');
    const contents = [
        { id: 'title', name: '스페이스 이름 순' },
        { id: 'time_create', name: '스페이스 생성일 순' },
        { id: 'first_name', name: '생성자 이름 순' },
    ];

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
                        // BGColor={ColorTypes.DARKGRAY}
                        IconColor={ColorTypes.WHITE}
                        onClick={onDetailSearchClick}
                    />
                </Stack>
                <Invite
                    isNew={inviteCount > 0}
                    isFilter={isInviteFilter}
                    onClick={onFilterInviteClick}
                />
                <Filter
                    filterColor={ColorTypes.DARKGRAY}
                    activateColor={ColorTypes.MAINBLUE}
                    disabledColor={ColorTypes.DARKGRAY}
                    onSortClick={onSortClick}
                    onFilterOpenClick={onFilterOpenClick}
                    onFilterClick={onFilterClick}
                    contents={contents}
                    isOpenFilter={isOpenFilter}
                    sortKey={sortKey}
                    sortOrder={sortOrder}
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
