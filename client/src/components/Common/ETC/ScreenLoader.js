// api 요청 로딩시 보여주는 spinner

import React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import '../Style/Common.css';

const Loader = ({ delay, height, tip }) => (
    <div className="ScreenLoaderContainer">
        <CircularProgress />
    </div>
);

export default Loader;
