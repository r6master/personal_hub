import React from 'react';
import MyJobTable from './MyJobTable';
import MyJobDetailCard from './MyJobDetailCard';
import styles from '../Style/MyJob.module.css';
import { Stack } from '@mui/material';

const MyJobList = () => (
    <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
        <div className={styles.TableContainer}>
            <MyJobTable />
        </div>
        <div className={styles.DetailCardHeight}>
            <MyJobDetailCard />
        </div>
    </Stack>
);

export default MyJobList;
