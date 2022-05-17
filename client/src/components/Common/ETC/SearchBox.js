import { Input } from '@mui/material';
import { FormControl, InputAdornment } from '@mui/material';
import React from 'react';
import Cross from '../Button/Cross';
import Search from '../Icon/Search';
import { SearchBoxStyle } from '../Style/CommonComponentStyle';

const SearchBox = props => {
    const { width, onKeyPress, onCancel } = props;
    const [keyword, setKeyword] = React.useState('');

    let inputWidth = '250px';

    if (width) {
        inputWidth = width;
    }

    const handleChange = event => {
        setKeyword(event.target.value);
    };

    const handleKeyPress = e => {
        if (e.key === 'Enter') {
            onKeyPress(keyword);
        }
    };

    const handleCancel = () => {
        setKeyword('');
        onCancel();
    };

    return (
        <FormControl variant="standard" sx={SearchBoxStyle(inputWidth)}>
            <Input
                placeholder="Search"
                value={keyword}
                onChange={handleChange}
                onKeyPress={handleKeyPress}
                startAdornment={
                    <InputAdornment position="start">
                        <Search size={20} />
                    </InputAdornment>
                }
                endAdornment={
                    <InputAdornment position="end">
                        <Cross size={14} color={'#C4C4C4'} onClick={handleCancel} />
                    </InputAdornment>
                }
            />
        </FormControl>
    );
};

export default SearchBox;
