import React, { useState, useEffect } from 'react';
import {
    Card,
    CardHeader,
    Typography,
    CardContent,
    CardActions,
    Button,
    Avatar,
    AvatarGroup,
    Chip,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ViewInArIcon from '@mui/icons-material/ViewInAr';
import PublicIcon from '@mui/icons-material/Public';
import PublicOffIcon from '@mui/icons-material/PublicOff';
import LockIcon from '@mui/icons-material/Lock';
import NoEncryptionIcon from '@mui/icons-material/NoEncryption';
import styles from './Space.module.css';
import { useDispatch, useSelector } from 'react-redux';
import { getLocalTime } from '../../../utils/getLocalTime';
import { CopyToClipboard } from 'react-copy-to-clipboard';

const SpaceCard = () => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);

    return (
        <Card className={styles.DetailCard}>
            <CardHeader
                className={styles.DetailCardHeader}
                titleTypographyProps={DetailCardHeaderTypographyPropsStyle}
                title="Detail"
            />
            <CardContent style={ActionDetailCardStyle}>
            </CardContent>
        </Card>
    );
}
export default SpaceCard;