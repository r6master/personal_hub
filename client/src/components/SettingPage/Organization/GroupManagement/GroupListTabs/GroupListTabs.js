import { TabPanel } from '@mui/lab';
import { Tab, Tabs } from '@mui/material';
import React from 'react';
import MembersTabPanel from './MembersTabPanel';

function GroupListTabs(props) {
    const [tabIndex, setTabIndex] = React.useState(0)

    const handleTabChange = (e, newTabIndex) =>{
        setTabIndex(newTabIndex)
        console.log(newTabIndex)
    }

    return (
        <>
        <Tabs value={tabIndex} onChange={handleTabChange}>
        <Tab label="Members"  />
        <Tab label="Contents"  />

      </Tabs>
    {tabIndex === 0 ? <MembersTabPanel/> : null}
    {tabIndex === 1 ? <div>2</div> : null}

    </>
    );
}

export default GroupListTabs;