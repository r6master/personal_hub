import React from 'react';
// import Summary from './Summary';
import Settings from './Settings_WIP';
// import Settings from './Settings';
import Tools from './Tools';
// import Warning from './Warning';
import Summary from './Summary';
import '../Style/Guide.css';
import Warning from './Warning_WIP';

const GuideSummary = () => (
    <div className="GuideGridContainer">
        <div className="col-1">
            <Summary />
        </div>
        <div className="col-2">
            <Tools />
        </div>
        <div className="col-1">
            <Settings />
        </div>
        <div className="col-2">
            <Warning />
        </div>
    </div>
);

export default GuideSummary;
