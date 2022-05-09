import React from 'react';
import ReactLoading from 'react-loading';

const PageLoading = ({ type, color }) => (
    <div className="PageLoading">
        <ReactLoading type="spinningBubbles" color="#FFFFFF" height={93} width={93} />
        <label>Loading</label>
    </div>
);

export default PageLoading;
