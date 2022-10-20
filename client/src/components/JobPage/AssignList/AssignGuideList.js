import React from 'react';
import AssignableGuideTable from './AssignableGuideTable';
import AssignableGuideDetailCard from './AssignableGuideDetailCard';
import styles from '../Style/Assign.module.css';
import { Stack } from '@mui/material';

const AssignGuideList = () => (
  <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
    <div className={styles.TableContainer}>
    <AssignableGuideTable />
        </div>
        <div className={styles.DetailCardHeight}>
        <AssignableGuideDetailCard />
        </div>
  </Stack>
);

export default AssignGuideList;
