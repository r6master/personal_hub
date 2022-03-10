import React from 'react';
import ReactLoading from 'react-loading';
import Common from '../Style/Common.css'
 
const PageLoading = ({ type, color }) => (
    <div>
<ReactLoading type={type} color={color} height={160} width={160} />
    </div>
    
);
 
export default PageLoading;