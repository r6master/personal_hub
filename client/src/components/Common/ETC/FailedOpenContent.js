import React from 'react';
import ContentNotExist from '../Icon/ContentNotExist';

const FailedOpenContent = () => (
    <div className="FailedOpenContent">
        <ContentNotExist size={32} color={'#2D3E60'}/>
        <label>Sorry, the file you have requested does not exists</label>
    </div>
);

export default FailedOpenContent;
