import React, { useEffect, useState, useRef } from 'react';
import { Stack } from '@mui/material';
import DetailSearch from '../Button/DetailSearch';
import Search from '../Button/Search';
import '../Style/Common.css';

const SearchBox = props => {
    const { searchType, searchList, onKeyPress, onDetailSearchClick, onSearchList } = props;
    const [keyword, setKeyword] = useState('');
    const ref = useRef(null);

    useEffect(() => {
        return () => {
            setKeyword('');
        };
    }, []);

    useEffect(() => {
        console.log(ref)
    }, [ref]);

    const handleChange = event => {
        setKeyword(event.target.value);
        onSearchList(event.target.value);
    };

    const handleKeyPress = e => {
        if (keyword === '' || keyword === null) return;

        if (e.key === 'Enter') {
            onKeyPress(keyword);
            setKeyword('');
        }
    };

    const handleSearchClick = value => {
        if (value) {
            onSearchList(keyword);
        } else {
            setKeyword('');
        }
    };

    return (
        <div className="SearchContainer">
            <Stack direction="row" justifyContent="flex-start" alignItems="center" spacing={1}>
                <Stack
                    className="SearchBox"
                    direction="row"
                    justifyContent="flex-start"
                    alignItems="center"
                    spacing={0}
                >
                    <input
                        className="SearchInput"
                        ref={ref}
                        placeholder={`Search ${searchType}`}
                        onKeyPress={handleKeyPress}
                        onChange={handleChange}
                        value={keyword}
                    ></input>
                    <Search isSearchMode={keyword.length > 0} onClick={handleSearchClick} />
                </Stack>
                <DetailSearch IconColor="#000000" onClick={onDetailSearchClick} />
            </Stack>
            <div className='SearchListContainer' style={ref.current && {
                width: ref.current.clientWidth + 40,
                top: 40 + 16,
                left: ref.current.offsetLeft
            }}>
            {searchList}
            </div>
        </div>
    );
};

export default SearchBox;
