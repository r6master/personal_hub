import React from 'react';
import ARCTable from './ARCTable';
import ARCDetailCard from './ARCDetailCard';
import styles from './ARCList.module.css';
import { Stack } from '@mui/material';

const ARCList = () => (
    <Stack direction="row" justifyContent="flex-start" alignItems="flex-start" spacing={2}>
        <div className={styles.TableContainer}>
            <ARCTable className={styles.DetailCard} />
        </div>
        <div className={styles.DetailCardHeight}>
            <ARCDetailCard />
        </div>
    </Stack>
);

export default ARCList;
