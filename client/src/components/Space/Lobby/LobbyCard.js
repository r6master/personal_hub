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
    CardActionArea,
    CardMedia,
} from '@mui/material';
import PublicIcon from '@mui/icons-material/Public';
import PublicOffIcon from '@mui/icons-material/PublicOff';
import LockIcon from '@mui/icons-material/Lock';
import NoEncryptionIcon from '@mui/icons-material/NoEncryption';
import styles from '../Style/Space.module.css';
import { useDispatch, useSelector } from 'react-redux';
import { getLocalTime } from '../../../utils/getLocalTime';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { linkCopyStyle, ActionDetailCardStyle, ListCardThumbnail } from '../Style/SpaceStyle';
import { fetchSpaceData, resetSpace, fetchSpaceListData } from '../../../actions';

const SpaceCard = props => {
    const dispatch = useDispatch();
    const [sampleImage, setSampleImage] = useState('/icon/image.png');
    useEffect(() => {
        switch (props.type) {
            case 'video':
                setSampleImage(process.env.REACT_APP_VIDEO_SAMPLE);
                break;
            case 'image':
                setSampleImage(process.env.REACT_APP_IMAGE_SAMPLE);
                break;
            case 'audio':
                setSampleImage(process.env.REACT_APP_AUDIO_SAMPLE);
                break;
    
            case '3d':
                setSampleImage(process.env.REACT_APP_3D_SAMPLE);
                break;
    
            case '3da':
                setSampleImage(process.env.REACT_APP_3DA_SAMPLE);
                break;
        }
    }, []);
    
    return (
        <Card
            className={styles.Card}
            onClick={() => {
                dispatch(fetchSpaceData(props.id, null));
            }}
        >
            <CardActionArea>
                {props.thumbnail_url !== null ? (
                    <CardMedia
                        component="img"
                        style={ListCardThumbnail}
                        image={props.thumbnail_url}
                        alt="space thumbnail"
                    />
                ) : (
                    <CardMedia
                        component="img"
                        style={ListCardThumbnail}
                        image={sampleImage}
                        alt="space thumbnail"
                    />
                )}
                <CardContent style={ActionDetailCardStyle}>
                    <article>
                        <Typography variant="subtitle2">Title</Typography>
                        <Typography variant="caption">{props.title}</Typography>
                    </article>
                    <article>
                        <Typography variant="subtitle2">Public</Typography>
                        <Typography variant="caption">
                            {props.is_public ? (
                                <PublicIcon fontSize="small" />
                            ) : (
                                <PublicOffIcon fontSize="small" />
                            )}
                        </Typography>
                    </article>
                    <article>
                        <Typography variant="subtitle2">Started</Typography>
                        <Typography variant="caption">
                            {getLocalTime(props.time_start).fullDate}
                        </Typography>
                    </article>
                    <article>
                        <Typography variant="subtitle2">Connect Address</Typography>
                        <CopyToClipboard text={`https://emvhub.zinnotech.com/${props.address}`}>
                            <Button style={linkCopyStyle}>
                                https://emvhub.zinnotech.com/{props.address}
                            </Button>
                        </CopyToClipboard>
                    </article>
                    <article>
                        <Typography variant="subtitle2">Description</Typography>
                        <Typography variant="caption">{props.description}</Typography>
                    </article>
                </CardContent>
            </CardActionArea>
        </Card>
    );
};
export default SpaceCard;
