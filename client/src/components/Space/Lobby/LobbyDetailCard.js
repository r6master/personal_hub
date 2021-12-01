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
import styles from '../Space.module.css';
import { useDispatch, useSelector } from 'react-redux';
import {
    DetailCardHeaderTypographyPropsStyle,
    linkCopyStyle,
    EditButtonStyle,
    DeleteButtonStyle,
    ActionDetailCardStyle,
    AvatarGroupStyle,
    contentStyle,
} from '../SpaceStyle';
import { getLocalTime } from '../../../utils/getLocalTime';
import { CopyToClipboard } from 'react-copy-to-clipboard';

const SpaceDetailCard = () => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);
    const [loading, setLoading] = useState(false);
    const [isEdit, setIsEdit] = useState(false);

    const handleClick = () => {
        setLoading(true);
    };

    const handleClickEdit = () => {
        setIsEdit(true);
    };
    return (
        <Card className={styles.DetailCard}>
            <CardHeader
                className={styles.DetailCardHeader}
                titleTypographyProps={DetailCardHeaderTypographyPropsStyle}
                title="Detail"
            />
            <CardContent style={ActionDetailCardStyle}>
                {isEdit ? (
                    <content>
                        <article>
                            <Typography variant="subtitle2">Title</Typography>
                        </article>
                        <article>
                            <Typography variant="subtitle2">Description</Typography>
                        </article>
                        <article>
                            <Typography variant="subtitle2">Password required</Typography>
                        </article>
                        <article>
                            <Typography variant="subtitle2">Public</Typography>
                        </article>
                    </content>
                ) : (
                    <content>
                        <article>
                            <Typography variant="subtitle2">Title</Typography>
                            <Typography variant="caption">{spaces.space.title}</Typography>
                        </article>
                        <article>
                            <Typography variant="subtitle2">Description</Typography>
                            <Typography variant="caption">{spaces.space.description}</Typography>
                        </article>
                        <article>
                            <Typography variant="subtitle2">Password required</Typography>
                            <Typography variant="caption">
                                {spaces.space.is_password ? (
                                    <LockIcon fontSize="small" />
                                ) : (
                                    <NoEncryptionIcon fontSize="small" />
                                )}
                            </Typography>
                        </article>
                        <article>
                            <Typography variant="subtitle2">Public</Typography>
                            <Typography variant="caption">
                                {spaces.space.is_public ? (
                                    <PublicIcon fontSize="small" />
                                ) : (
                                    <PublicOffIcon fontSize="small" />
                                )}
                            </Typography>
                        </article>
                    </content>
                )}

                <article>
                    <Typography variant="subtitle2">Owner</Typography>
                    <Typography variant="caption">{spaces.space.email}</Typography>
                </article>
                <article>
                    <Typography variant="subtitle2">Created</Typography>
                    <Typography variant="caption">
                        {getLocalTime(spaces.space.time_create).fullDate}
                    </Typography>
                </article>
                <article>
                    <Typography variant="subtitle2">Users</Typography>

                    <AvatarGroup max={4} className={styles.AvatarBox}>
                        {spaces.space.space_entry_users.length !== 0 &&
                            spaces.space.space_entry_users.map(element => {
                                if (element.profile_url === null) {
                                    return (
                                        <Avatar alt={element.first_name[0] + element.last_name[0]}>
                                            {element.first_name[0].toUpperCase()}
                                            {element.last_name[0].toUpperCase()}
                                        </Avatar>
                                    );
                                }
                                return (
                                    <Avatar
                                        alt={element.first_name[0] + element.last_name[0]}
                                        src={element.profile_url}
                                    />
                                );
                            })}
                        <Avatar>N</Avatar>
                        <Avatar>N</Avatar>
                        <Avatar>N</Avatar>
                    </AvatarGroup>
                </article>
                <article>
                    <Typography variant="subtitle2">Contents</Typography>
                    <div className={styles.contentsBox}>
                        <Chip style={contentStyle} icon={<ViewInArIcon />} label="contents1" />
                        <Chip style={contentStyle} icon={<ViewInArIcon />} label="contents2" />
                        <Chip style={contentStyle} icon={<ViewInArIcon />} label="contents3" />
                        <Chip style={contentStyle} icon={<ViewInArIcon />} label="contents4" />
                        <Chip style={contentStyle} icon={<ViewInArIcon />} label="contents5" />
                        {spaces.space.contents.map(element => {
                            return <Chip icon={<ViewInArIcon />} label="contents1" />;
                        })}
                    </div>
                    <Typography variant="caption">aaaaa</Typography>
                </article>
                <article>
                    <Typography variant="subtitle2">Connect Address</Typography>
                    <CopyToClipboard text={`https://emvhub.zinnotech.com/${spaces.space.address}`}>
                        <Button style={linkCopyStyle}>
                            https://emvhub.zinnotech.com/{spaces.space.address}
                        </Button>
                    </CopyToClipboard>
                </article>
            </CardContent>
            <CardActions>
                <LoadingButton
                    onClick={handleClick}
                    loading={loading}
                    loadingPosition="start"
                    startIcon={<EditIcon />}
                    variant="contained"
                    style={EditButtonStyle}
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
                    style={DeleteButtonStyle}
                >
                    DELETE
                </LoadingButton>
            </CardActions>
        </Card>
    );
}
export default SpaceDetailCard;