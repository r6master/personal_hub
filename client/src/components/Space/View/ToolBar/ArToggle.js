import { FormControlLabel, Switch } from '@mui/material';
import React from 'react';

function ArToggle({isArOn}) {
    return (
        <FormControlLabel
        value="start"
        control={<Switch checked={isArOn} color="primary" />}
        label="AR Markup"
        labelPlacement="start"
       
      />
    );
}

export default ArToggle;