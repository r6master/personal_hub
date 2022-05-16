import { Input } from '@mui/material';
import { FormControl, InputAdornment } from '@mui/material';
import React from 'react';
import Cross from '../Button/Cross';
import Search from '../Icon/Search';

const SearchBox = props => {
    const { width, onKeyPress, onCancel } = props;

    let inputWidth = '250px';

    if (width) {
        inputWidth = width;
    }

    const SearchBoxStyle = {
        width: inputWidth,
        marginBottom: '.5rem',
        paddingLeft: '1rem',
    };

    const [keyword, setKeyword] = React.useState('');

    const handleChange = event => {
        setKeyword(event.target.value);
    };

    const handleKeyPress = e => {
        // if (keyword === '' || keyword === null) return;

        if (e.key === 'Enter') {
            onKeyPress(keyword);
        }
    };

    const handleCancel = () => {
        setKeyword('');
        onCancel();
    };

    return (
        <FormControl variant="standard" className={'SearchBox'} sx={SearchBoxStyle}>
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
