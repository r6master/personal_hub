import React, { useEffect, useState } from 'react';
import DetailSearch from '../Button/DetailSearch';
import Search from '../Button/Search';
import '../Style/Common.css';

const SearchBox = props => {
    const {
        searchType,
        searchList,
        onKeyPress,
        onSearchList,
        keyword,
        onChangeKeyword,
<<<<<<< HEAD
        isDetailSearch,
=======
        isDetailSearchOption,
        detailSearchComponent
>>>>>>> se_lobby_search
    } = props;

    const [isDetailSearch, setIsDetailSearch] = useState(false);
    const [isDetail, setIsDetail] = useState(false);

    useEffect(() => {
        setIsDetailSearch(isDetailSearchOption);
        return () => {
            onChangeKeyword('');
        };
    }, []);

    const handleChange = event => {
        onChangeKeyword(event.target.value);
        onSearchList(event.target.value);
    };

    const handleKeyPress = e => {
        if (keyword === '' || keyword === null) return;

        if (e.key === 'Enter') {
            onKeyPress(keyword);
            onChangeKeyword('');
        }
    };

    const handleSearchClick = value => {
        if (value) {
            onKeyPress('');
        }
        onChangeKeyword('');
        onSearchList('');
    };

    const handleOpenDetail = () => {
        let result = isDetail;
        if (isDetail) {
            result = false;
        } else {
            result = true;
        }
        setIsDetail(result);
    };

    return (
        <div className="SearchContainer">
            <div className="SearchBox">
                <div className="SearchDropBox">
                    <input
                        placeholder={`Search ${searchType}`}
                        onKeyPress={handleKeyPress}
                        onChange={handleChange}
                        value={keyword}
                    ></input>
                    <div className="SearchListContainer">{searchList}</div>
                    {isDetail && <div className="SearchDetailContainer">{searchList}</div>}
                </div>
            </div>
            <div className="SearchButton">
                <Search isSearchMode={keyword.length > 0} onClick={handleSearchClick} />
            </div>
            {isDetailSearch && (
                <>
                    <div className="SearchDetailButton">
                        <DetailSearch IconColor="#000000" onClick={handleOpenDetail} />
                    </div>
                </>
            )}
        </div>
    );
};

export default SearchBox;
