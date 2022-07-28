import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    addGuideAttach,
    addGuideAttachFromServer,
    changeGuideAttachTitle,
    changeGuideInput,
    deleteGuideAttach,
} from '../../../actions';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import FileUploader from '../../FileUploader/FileUploader';
import Attach from '../../Attach';
import GuideCard from './GuideCard';
import CloseIcon from '../../Common/Button/Cross';
import { v4 as uuid_v4 } from 'uuid';
function Summary(props) {
    const dispatch = useDispatch();

    const guide_mode = useSelector(state => state.guide_mode);
    const is_modifying = useSelector(state => state.is_modifying);
    const title = useSelector(state => state.guide.data.title);
    const description = useSelector(state => state.guide.data.description);
    const attaches = useSelector(state => state.guide.data.attaches);
    const guide_time = useSelector(state =>
        state.guide?.data.steps?.reduce((acc, curr) => acc + curr.expected_time, 0),
    );

    const handleInputChange = e => {
        const scrollHeight = e.target.scrollHeight;
        if (e.target.nodeName === 'TEXTAREA')
            e.target.style.setProperty('height', `${scrollHeight}px`);
        dispatch(changeGuideInput(e.target.value, e.target.name));
    };

    const handleLocalAttach = e => {
        const attaches = e.target.files;
        console.log({ attaches });
        if (attaches.length !== 0) {
            Array.from(attaches).forEach(attach => {
                console.log({ attaches });
                attach.uid = uuid_v4();
                dispatch(addGuideAttach(attach));
            });
        }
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
        return data?.map(({ thumbnail_url, title, type, uid, url }) => (
            <Attach key={uid} thumbnail_url={thumbnail_url} type={type} url={url}>
                {(guide_mode === 'CREATE' || is_modifying) && (
                    <div className="AttachRemoveButton">
                        <CloseIcon size="1rem" color="red" onClick={() => dispatch(onClick(uid))} />
                    </div>
                )}
                <input
                    className="AttachTitle"
                    type="text"
                    value={title}
                    readOnly={guide_mode === 'CREATE' || is_modifying ? false : true}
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
                    <label className="H8 Required" htmlFor="title">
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
                        // id="description"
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
                        attachType={'guide'}
                    />
                    <div className="AttachContainer">
                        {renderAttaches(attaches, deleteGuideAttach)}
                    </div>
                </div>
            </div>
        );
    };
    return (
        <>
            <GuideCard
                title="Summary"
                titleIcon={<AccountTreeIcon fontSize="small" />}
                borderColor="#1890ff"
                content={renderCardContent()}
            />
        </>
    );
}

export default Summary;
