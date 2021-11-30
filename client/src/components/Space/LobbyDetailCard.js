import * as React from 'react';
import { Card, CardHeader, Typography, CardContent, Link, Button } from '@mui/material';
import './Space.module.css';
import { DetailCardHeaderTypographyProps, linkCopy } from './MUIStyle';

export default function RecipeReviewCard() {
    const ariaLabel = { 'aria-label': 'description' };
    return (
        <Card className='DetailCard'>
            <CardHeader
                className='DetailCardHeader'
                titleTypographyProps={DetailCardHeaderTypographyProps}
                title="Detail"
            />
            <CardContent>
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
        </Card>
    );
}
