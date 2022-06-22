import React, { useEffect, useState } from 'react';
import DetailSearch from '../Button/DetailSearch';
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
        isDetailSearchOption,
        isDetailSearchWindow,
        detailSearchComponent,
        onDetailSearchCancel,
        dropBoxTopPosition,
    } = props;

    const [isDetailSearch, setIsDetailSearch] = useState(false);

    useEffect(() => {
        setIsDetailSearch(isDetailSearchOption);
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
        <div
            className="SearchContainer"
            style={{
                width: width,
                height: height,
            }}
        >
            <div className="SearchBox">
                <input
                    placeholder={`Search ${searchType}`}
                    onKeyPress={handleKeyPress}
                    onChange={handleChange}
                    value={keyword}
                    style={{
                        width: width,
                        height: height,
                    }}
                ></input>
                <div className="SearchButton">
                    <Search
                        isSearchMode={keyword && keyword.length > 0}
                        onClick={handleSearchClick}
                    />
                </div>
                {isDetailSearch && (
                    <>
                        <div className="SearchDetailButton">
                            <DetailSearch IconColor="#000000" onClick={onDetailSearchCancel} />
                        </div>
                    </>
                )}
            </div>
            {searchList && searchList.length > 0 && (
                <div className="DropBox" style={{ top: dropBoxTopPosition }}>
                    <div className="SearchListContainer">{searchList}</div>
                    {isDetailSearchWindow && (
                        <div className="SearchDetailContainer">{detailSearchComponent}</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SearchBox;
