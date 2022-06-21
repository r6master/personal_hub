import { height } from '@mui/system';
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
<<<<<<< HEAD
=======
        dropBoxTopPosition,
>>>>>>> se_company_assign_front
    } = props;

    const [isDetailSearch, setIsDetailSearch] = useState(false);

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
        }
    };

    const handleSearchClick = value => {
        if (value) {
            onKeyPress('');
        }
        onChangeKeyword('');
        onSearchList('');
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
                    <Search isSearchMode={keyword.length > 0} onClick={handleSearchClick} />
                </div>
                {isDetailSearch && (
                    <>
                        <div className="SearchDetailButton">
                            <DetailSearch IconColor="#000000" onClick={onDetailSearchCancel} />
                        </div>
                    </>
                )}
            </div>
            {searchList.length > 0 && (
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
