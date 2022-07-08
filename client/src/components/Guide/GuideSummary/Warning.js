import React from 'react';
import GuideCard from './GuideCard';
import WarningIcon from '@mui/icons-material/WarningAmber';
import { useDispatch, useSelector } from 'react-redux';
import {
    changeWarningInput,
    addWarningAttach,
    addWarningAttachFromServer,
    changeWarningAttachTitle,
    deleteWarningAttach,
} from '../../../actions';
import FileUploader from '../../FileUploader/FileUploader';
import CloseIcon from '../../Common/Button/Cross';
import Attach from '../../Attach';
import { v4 as uuid_v4 } from 'uuid';

const Warning = props => {
    const dispatch = useDispatch();
    const guide_mode = useSelector(state => state.guide_mode);
    const is_modifying = useSelector(state => state.is_modifying);
    const warning = useSelector(state => state.guide.data.warning);

    const handleWarningInputChange = e => {
        const scrollHeight = e.target.scrollHeight;
        if (e.target.nodeName === 'TEXTAREA')
            e.target.style.setProperty('height', `${scrollHeight}px`);
        dispatch(changeWarningInput(e.target.value, e.target.name));
    };

    const handleLocalAttach = e => {
        const attaches = e.target.files;
        if (attaches.length !== 0) {
            Array.from(attaches).forEach(attach => {
                attach.uid = uuid_v4();
                dispatch(addWarningAttach(attach));
            });
        }
    };

    const handleServerAttach = file => {
        dispatch(addWarningAttachFromServer(file));
    };

    const handleAttachRemove = ({ uid }) => {
        dispatch(deleteWarningAttach(uid));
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
                            changeWarningAttachTitle({
                                uid,
                                title: e.target.value,
                            }),
                        )
                    }
                />
            </Attach>
        ));
    };

    const renderContent = (
        <div className="CardBody">
            <div className="CardInput">
                <label className="H8" htmlFor="title">
                    Description:
                </label>
                <textarea
                    type="text"
                    name="description"
                    value={warning.description}
                    disabled={guide_mode === 'VIEW' && !is_modifying}
                    onChange={handleWarningInputChange}
                />
            </div>
            <div className="FileUploader">
                <label className="H8">Attachment:</label>
                <FileUploader
                    onLocalAttach={handleLocalAttach}
                    onServerAttach={handleServerAttach}
                    onRemove={handleAttachRemove}
                    attachType={'warning'}
                />
                <div className="AttachContainer">
                    {renderAttaches(warning.attaches, deleteWarningAttach)}
                </div>
            </div>
        </div>
    );

    return (
        <GuideCard
            title="Warning"
            titleIcon={<WarningIcon color="warning" fontSize="small" />}
            borderColor="#ff3f00"
            content={renderContent}
        />
    );
};

export default Warning;
