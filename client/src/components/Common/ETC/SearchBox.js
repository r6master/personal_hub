import React, { useEffect, useState } from 'react';
import { Stack } from '@mui/material';
import DetailSearch from '../Button/DetailSearch';
import Search from '../Button/Search';
import '../Style/Common.css';

const SearchBox = props => {
    const { searchType, onKeyPress, onDetailSearchClick } = props;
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
                        placeholder={`Search ${searchType}`}
                        onKeyPress={handleKeyPress}
                        onChange={handleChange}
                        value={keyword}
                    ></input>
                    <Search />
                </Stack>
                <DetailSearch
                    IconColor='#000000'
                    onClick={onDetailSearchClick}
                />
            </Stack>
        </div>
    );
};

export default SearchBox;
