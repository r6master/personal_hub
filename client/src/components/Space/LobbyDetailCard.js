import React, { useState } from 'react';
import { Card, CardHeader, Typography, CardContent, CardActions, Button } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import styles from './Space.module.css';
import { DetailCardHeaderTypographyProps, linkCopy, EditButton, DeleteButton, ActionDetailCard } from './MUIStyle';

export default function RecipeReviewCard() {
    const [loading, setLoading] = useState(false);
    const handleClick = () => {
        setLoading(true);
    };
    return (
        <Card className={styles.DetailCard}>
            <CardHeader
                className={styles.DetailCardHeader}
                titleTypographyProps={DetailCardHeaderTypographyProps}
                title="Detail"
            />
            <CardContent style={ActionDetailCard}>
                <article>
                    <Typography variant="subtitle2">Title</Typography>
                    <Typography variant="caption">aaaaa</Typography>
                </article>
                <article>
                    <Typography variant="subtitle2">Password required</Typography>
                    <Typography variant="caption">TRUE</Typography>
                </article>
                <article>
                    <Typography variant="subtitle2">Owner</Typography>
                    <Typography variant="caption">aaaaa</Typography>
                </article>
                <article>
                    <Typography variant="subtitle2">Created</Typography>
                    <Typography variant="caption">aaaaa</Typography>
                </article>
                <article>
                    <Typography variant="subtitle2">User</Typography>
                    <Typography variant="caption">aaaaa</Typography>
                </article>
                <article>
                    <Typography variant="subtitle2">Contents</Typography>
                    <Typography variant="caption">aaaaa</Typography>
                </article>
                <article>
                    <Typography variant="subtitle2">Connect Address</Typography>
                    <Button style={linkCopy}>https://emvhub.zinnotech.com</Button>
                </article>
            </CardContent>
            <CardActions>
                <LoadingButton
                    onClick={handleClick}
                    loading={loading}
                    loadingPosition="start"
                    startIcon={<EditIcon />}
                    variant="contained"
                    style={EditButton}
                >
                    Edit
                </LoadingButton>
            </CardActions>
            <CardActions>
                <LoadingButton
                    onClick={handleClick}
                    loading={loading}
                    loadingPosition="start"
                    startIcon={<DeleteIcon />}
                    variant="contained"
                    style={DeleteButton}
                >
                    DELETE
                </LoadingButton>
            </CardActions>
        </Card>
    );
}
