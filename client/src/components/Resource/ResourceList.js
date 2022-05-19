import React from 'react';
import { Stack } from '@mui/material';
import ResourceTable from './ResourceTable';
import ResourceDetailCard from './ResourceDetailCard';
import styles from './Style/Resource.module.css';

const ResourceList = () => (
    <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
        <ResourceTable height="69vh" />
        <div className={styles.DetailCardHeight}>
            <ResourceDetailCard />
        </div>
    </Stack>
);

export default ResourceList;
