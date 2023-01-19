import React, { useEffect, useState } from 'react';
import Search from '../Button/Search';
import '../Style/Common.css';

const SearchBox = props => {
    const {
        width,
        height,
        searchType,
        searchList,
        onKeyPress,
        onSearchList,
        keyword,
        onChangeKeyword,
        isDetailSearchWindow,
        detailSearchComponent,
        dropBoxTopPosition,
        onResetKeyword,
    } = props;

    useEffect(() => {
        return () => {
            if (onChangeKeyword) onChangeKeyword('');
        };
    }, []);

    const handleChange = event => {
        onChangeKeyword(event.target.value);
        if (onSearchList) onSearchList(event.target.value);
    };

    const handleKeyPress = e => {
        if (keyword === null) return;

        if (e.key === 'Enter') {
            onKeyPress(keyword);
        }
    };

    const handleSearchClick = value => {
        if (value) {
            onKeyPress('');
        }
        onChangeKeyword('');

        if (onSearchList) onSearchList('');
    };

    return (
        <div className="SearchContainer">
            <div className="SearchBox">
                <div className="SearchButton">
                    <img src="/icon/searchIcon.svg" width="16" height="16" />
                    {/* <Search
                        isSearchMode={keyword && keyword.length > 0}
                        onClick={handleSearchClick}
                    /> */}
                </div>
                <input
                    className="SearchInput InputText"ß
                    placeholder={`${searchType}`}
                    onKeyPress={handleKeyPress}
                    onChange={handleChange}
                    value={keyword}
                    style={{
                        width: width,
                        height: height,
                    }}
                />

                {/* 상세 검색기능이 필요없으면 삭제  */}
                {/* {isDetailSearch && (
                    <>
                        <div className="SearchDetailButton">
                            <DetailSearch IconColor="#000000" onClick={onDetailSearchCancel} />
                        </div>
                    </>
                )} */}
            </div>

            <div className="DropBox" style={{ top: dropBoxTopPosition }}>
                {searchList && searchList.length > 0 && (
                    <div className="SearchListContainer">{searchList}</div>
                )}
                {isDetailSearchWindow && (
                    <div className="SearchDetailContainer">{detailSearchComponent}</div>
                )}
            </div>
        </div>
    );
};

export default SearchBox;
