import * as React from 'react';
import TextField from '@mui/material/TextField';
import { Autocomplete } from '@mui/material';
import { CompanyListStyle } from '../Style/CommonComponentStyle';
import KeyboardArrowDownOutlinedIcon from '@mui/icons-material/KeyboardArrowDownOutlined';

const CompanyFilterDropdown = props => {
    const { data, onChange } = props;
    const handleClick = (event,value) => {
        if(value === null)
        return;
        onChange(value)
    };

    return (
        <Autocomplete
            disablePortal
            size='small'
            id="combo-box-demo"
            options={data}
            getOptionLabel={option => option.name}
            defaultValue={data[0]}
            disableClearable={true}
            popupIcon={<KeyboardArrowDownOutlinedIcon />}
            onChange={handleClick}
            style={CompanyListStyle}
            renderInput={params => (
                <TextField {...params} label={'Company'} />
            )}
        />
    );
};

export default CompanyFilterDropdown;
