import React from 'react';
import GuideCard from './GuideCard';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import { useDispatch, useSelector } from 'react-redux';
import {
    addGuideAttach,
    addGuideAttachFromServer,
    changeGuideAttachTitle,
    changeGuideInput,
    deleteGuideAttach,
} from '../../../actions';
import FileUploader from '../../FileUploader';
import TextField from '@material-ui/core/TextField';
// import { Grid } from '@material-ui/core';
import Attach from '../../Attach';
import { IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { AttachRemoveIcon } from '../Style/GuideStyle';
import { Grid } from '@mui/material';
function Summary(props) {
    const dispatch = useDispatch();

    const guide_mode = useSelector(state => state.guide_mode);
    const is_modifying = useSelector(state => state.is_modifying);
    const title = useSelector(state => state.guide.data.title);
    const description = useSelector(state => state.guide.data.description);
    const attaches = useSelector(state => state.guide.data.attaches);
    const guide_time = useSelector(state =>
        state.guide.data.steps.reduce((acc, curr) => acc + curr.expected_time, 0),
    );

    const handleInputChange = e => {
        dispatch(changeGuideInput(e.target.value, e.target.name));
    };

    const handleLocalAttach = ({ file }) => {
        dispatch(addGuideAttach(file));
    };

    const handleServerAttach = file => {
        dispatch(addGuideAttachFromServer(file));
    };

    const handleAttachRemove = ({ uid }) => {
        dispatch(deleteGuideAttach(uid));
    };

    const renderEstimatedTime = time => {
        if (guide_mode === 'CREATE') {
            return <div>Estimated Time {time || 0} min</div>;
        }

        if (guide_mode === 'VIEW' && time > 0) {
            return <div>Estimated Time {time} min</div>;
        }

        return null;
    };

    const renderAttaches = (data, onClick) => {
        return data.map(({ name, thumbnail_url, title, type, uid, url }) => (
            <Attach
                key={uid}
                thumbnail_url={thumbnail_url}
                title={title || name}
                type={type}
                url={url}
            >
                {(guide_mode === 'CREATE' || is_modifying) && (
                    <IconButton sx={AttachRemoveIcon} onClick={() => dispatch(onClick(uid))}>
                        <CloseIcon />
                    </IconButton>
                )}
                <TextField
                    value={title}
                    InputProps={{
                        disableUnderline: true,
                        readOnly: guide_mode === 'CREATE' || is_modifying ? false : true,
                    }}
                    onChange={e =>
                        dispatch(
                            changeGuideAttachTitle({
                                uid,
                                title: e.target.value,
                            }),
                        )
                    }
                />
            </Attach>
        ));
    };

    const renderCardContent = () => {
        return (
            <div className="CardBody">
                <div className="CardInput">
                    <label className="H8" htmlFor="title">
                        Title:
                    </label>
                    <input
                        required
                        type="text"
                        id="title"
                        name="title"
                        value={title}
                        disabled={guide_mode === 'VIEW' && !is_modifying}
                        onChange={handleInputChange}
                    />
                </div>
                <div className="CardInput">
                    <label className="H8" htmlFor="title">
                        Description:
                    </label>
                    <textarea
                        type="text"
                        id="description"
                        name="description"
                        value={description}
                        disabled={guide_mode === 'VIEW' && !is_modifying}
                        onChange={handleInputChange}
                    />
                </div>
                {renderEstimatedTime(guide_time)}
                <div className="FileUploader">
                    <label className="H8">Attachment:</label>
                    <FileUploader
                        onLocalAttach={handleLocalAttach}
                        onServerAttach={handleServerAttach}
                        onRemove={handleAttachRemove}
                    />
                    <Grid container>{renderAttaches(attaches, deleteGuideAttach)}</Grid>
                </div>
            </div>
        );
    };
    return (
        <>
            <GuideCard
                title={
                    <>
                        <AccountTreeIcon fontSize="small" />
                        Summary
                    </>
                }
                borderColor="#1890ff"
                content={renderCardContent()}
            />
        </>
    );
}

export default Summary;
