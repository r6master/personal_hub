import React, { useEffect, useState } from 'react';
import DetailSearch from '../Button/DetailSearch';
import ExitCircle from '../Button/ExitCircle';
import Search from '../Button/Search';
import CrossCircle from '../Icon/CrossCircle';
import FilledCrossCircle from '../Icon/FilledCrossCircle';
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
        onResetKeyword,
    } = props;

    const [isDetailSearch, setIsDetailSearch] = useState(false);
    const [isTyping, setIsTyping] = useState(false);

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
        <div className="SearchContainer">
            <div className={keyword.length > 0 || isTyping ? 'SearchBox' : 'SearchBox InActiveInput'}>
                <div className="SearchButton">
                    <Search
                        isSearchMode={keyword && keyword.length > 0}
                        onClick={handleSearchClick}
                    />
                </div>
                <input
                    className={
                        keyword.length > 0 || isTyping ? 'SearchInput' : 'SearchInput InActiveInput'
                    }
                    placeholder={`${searchType}`}
                    onFocus={() => {
                        setIsTyping(true);
                    }}
                    onBlur={() => {
                        setIsTyping(false);
                    }}
                    onKeyPress={handleKeyPress}
                    onChange={handleChange}
                    value={keyword}
                    style={{
                        width: width,
                        height: height,
                    }}
                />

                {
                    <>
                        <div onClick={onResetKeyword} className="ResetKeywordButton">
                            <span className={keyword.length > 0 || isTyping ? 'ShowResetButton' : 'HideResetButton'}>
                                <FilledCrossCircle size={24} color="#FFFFFF" BGColor="#B8BEC5" />
                            </span>
                        </div>
                    </>
                }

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
