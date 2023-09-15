import { TabPanel } from '@mui/lab';
import { Tab, Tabs } from '@mui/material';
import React from 'react';
import MembersTabPanel from './MembersTabPanel';
import ContentsTabPanel from './ContentsTabPanel';

function GroupListTabs(props) {
    const [tabIndex, setTabIndex] = React.useState(0)

    const handleTabChange = (e, newTabIndex) =>{
        setTabIndex(newTabIndex)
    }

    return (
        <>
        <Tabs value={tabIndex} onChange={handleTabChange}>
        <Tab label="Members"  />
        <Tab label="Contents"  />

      </Tabs>
    {tabIndex === 0 ? <MembersTabPanel/> : null}
    {tabIndex === 1 ? <div><ContentsTabPanel/></div> : null}

    </>
    );
}

export default GroupListTabs;