import React from 'react';
import GuideTable from './GuideTable';
import GuideDetailCard from './GuideDetailCard';
import styles from './Style/Guide.module.css';
import { Stack } from '@mui/material';

const GuideList = () => (
  <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
        <div className={styles.TableContainer}>
        <GuideTable />
        </div>
        <div className={styles.DetailCardHeight}>
        <GuideDetailCard />
        </div>
    </Stack>
);

export default GuideList;
