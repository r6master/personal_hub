import React, { useEffect, useState } from 'react';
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
        isDetailSearchWindow,
        detailSearchComponent,
        dropBoxTopPosition,
        onResetKeyword,
    } = props;

    const [isTyping, setIsTyping] = useState(false);

    useEffect(() => {
        return () => {
            if (onChangeKeyword) onChangeKeyword('');
        };
    }, []);

    useEffect(() => {
        if (keyword.length > 0) setIsTyping(true);
        if (keyword.length <= 0) setIsTyping(false);
    }, [keyword]);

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
                    <img src="/icon/searchIcon.svg" width="16" height="16" onClick={handleSearchClick} />
                </div>
                <input
                    className="SearchInput InputText"
                    placeholder={`${searchType}`}
                    onKeyPress={handleKeyPress}
                    onChange={handleChange}
                    value={keyword}
                    style={{
                        width: width,
                        height: height,
                    }}
                />
                <div onClick={onResetKeyword} className="ResetKeywordButton">
                    <span className={keyword.length > 0 || isTyping ? 'ShowResetButton' : 'HideResetButton'}>
                        <FilledCrossCircle size={24} color="#FFFFFF" BGColor="#B2B2B2" />
                    </span>
                </div>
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
