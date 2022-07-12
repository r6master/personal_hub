import React, { useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    addGuideToStep,
    addStep,
    addStepAttach,
    addStepAttachFromServer,
    addTask,
    changeStepAttachTitle,
    changeStepInput,
    deleteAllStepAttach,
    deleteStep,
    deleteStepAttach,
    selectStep,
    selectTask,
    selectToolbar,
} from '../../actions';
import { getSelectedStepState } from '../../selectors';
import CloseIcon from '../Common/Button/Cross';
import Toolbar from '../Toolbar';
import FileUploader from '../FileUploader';
import Attach from '../Attach';
import TaskDetail from './TaskDetail';
import { v4 as uuid_v4 } from 'uuid';
// import TaskDetail from './TaskDetail';

const StepDetail = props => {
    const { length, isReport } = props;

    const stepRef = useRef();
    const dispatch = useDispatch();
    const step = useSelector(state => getSelectedStepState(state));
    const guide_mode = useSelector(state => state.guide_mode);
    const is_modifying = useSelector(state => state.is_modifying);
    const selected_step = useSelector(state => state.selected_step);
    const selected_toolbar = useSelector(state => state.selected_toolbar);

    useEffect(() => {
        onScrollToStep();
    }, []);

    const onScrollToStep = () => {
        if (stepRef.current && selected_toolbar === `list-step-${selected_step.sequence}`) {
            stepRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const handleDetailClick = () => {
        dispatch(selectStep(selected_step.sequence, selected_step.index));
        dispatch(selectTask(selected_step.sequence, '', ''));
        dispatch(selectToolbar(`detail-step-${selected_step.sequence}`));
    };

    const handleInputChange = e => {
        const scrollHeight = e.target.scrollHeight;
        if (e.target.nodeName === 'TEXTAREA')
            e.target.style.setProperty('height', `${scrollHeight}px`);

        dispatch(changeStepInput(e.target.name, e.target.value, selected_step.sequence));
    };

    const onScrollToNewTask = () => {
        const activeTask = document.getElementById('active-task-detail');
        activeTask.scrollIntoView({ behavior: 'smooth' });
    };

    const handleLocalAttach = e => {
        const attaches = e.target.files;

        if (attaches.length !== 0) {
            Array.from(attaches).forEach(attach => {
                attach.uid = uuid_v4();
                dispatch(addStepAttach(attach, selected_step.sequence));
            });
        }
    };

    const handleServerAttach = file => {
        dispatch(addStepAttachFromServer(file, selected_step.sequence));
    };

    const handleGuideAttach = guide => {
        dispatch(addGuideToStep(guide, selected_step.sequence));
    };

    const handleAttachRemove = ({ uid }) => {
        dispatch(deleteStepAttach(uid, selected_step.sequence));
    };

    const handleDeleteAttach = () => {
        dispatch(changeStepInput('has_attachments', false, selected_step.sequence));
        dispatch(deleteAllStepAttach(selected_step.sequence));
    };

    const renderExpectedTime = () => {
        return (
            <div className="CardInput">
                <label className="H8" htmlFor="expected_time">
                    Expected Time (min):
                </label>
                <div className="RemoveExpectedTime">
                    <input
                        min="0"
                        max="1000"
                        type="number"
                        id="expected_time"
                        name="expected_time"
                        value={step.expected_time || 0}
                        disabled={guide_mode === 'VIEW' && !is_modifying}
                        onChange={e => {
                            dispatch(
                                changeStepInput(
                                    'expected_time',
                                    e.target.value,
                                    selected_step.sequence,
                                ),
                            );
                        }}
                        onFocus={e => e.target.select()}
                    />
                    {(guide_mode === 'CREATE' || (guide_mode === 'VIEW' && is_modifying)) && (
                        <div>
                            <CloseIcon
                                size="1rem"
                                color="red"
                                onClick={() => {
                                    dispatch(
                                        changeStepInput(
                                            'has_expected_time',
                                            false,
                                            selected_step.sequence,
                                        ),
                                    );
                                    dispatch(
                                        changeStepInput(
                                            'expected_time',
                                            null,
                                            selected_step.sequence,
                                        ),
                                    );
                                }}
                            />
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const renderAttaches = (data, onClick) => {
        return data?.map(({ thumbnail_url, title, type, uid, url }) => (
            <Attach key={uid} thumbnail_url={thumbnail_url} type={type} url={url}>
                {(guide_mode === 'CREATE' || is_modifying) && (
                    <div className="AttachRemoveButton">
                        <CloseIcon
                            size="1rem"
                            color="red"
                            onClick={() => dispatch(onClick(uid, selected_step.sequence))}
                        />
                    </div>
                )}
                <input
                    className="AttachTitle"
                    type="text"
                    value={title}
                    readOnly={guide_mode === 'CREATE' || is_modifying ? false : true}
                    onChange={e =>
                        dispatch(
                            changeStepAttachTitle({
                                uid,
                                sequence: selected_step.sequence,
                                title: e.target.value,
                            }),
                        )
                    }
                />
            </Attach>
        ));
    };

    const renderUpload = () => {
        return (
            <div className="FileUploader">
                <label className="H8">Attachment:</label>
                <div className="StepAttachBox">
                    <FileUploader
                        className="step-attachments"
                        attachType="step-attachments"
                        onLocalAttach={handleLocalAttach}
                        onServerAttach={handleServerAttach}
                        onRemove={handleAttachRemove}
                        onGuideAttach={handleGuideAttach}
                        // attachType={'guide'}
                    />
                    {(guide_mode === 'CREATE' || is_modifying) && (
                        // <IconButton className='CancelAttachBtn'  size='small'>

                        // </IconButton>
                        <CloseIcon size="1rem" color="red" onClick={handleDeleteAttach} />
                    )}
                </div>
                <div className="AttachContainer">
                    {renderAttaches(step.attaches, deleteStepAttach)}
                </div>
            </div>
        );
    };

    const renderTaskDetail = () => {
        return step.tasks.map(
            (
                {
                    actions,
                    attaches,
                    description,
                    has_attachments,
                    is_mandatory,
                    sequence,
                    title,
                    type,
                },
                index,
            ) => (
                <TaskDetail
                    actions={actions}
                    attaches={attaches}
                    description={description}
                    hasAttachments={has_attachments}
                    isMandatory={is_mandatory}
                    isReport={isReport}
                    key={sequence}
                    stepIndex={selected_step.index}
                    stepSequence={selected_step.sequence}
                    tasks={step.tasks}
                    taskIndex={index}
                    taskSequence={sequence}
                    taskType={type}
                    title={title}
                />
            ),
        );
    };

    const renderToolbar = () => {
        const tools = [
            {
                description: 'Add Step',
                disabled: false,
                url: '/icon/plus.png',
                onClick: async () => {
                    await dispatch(addStep(selected_step.index));
                    await dispatch(selectStep(selected_step.sequence + 1, selected_step.index + 1));
                    await dispatch(selectTask(selected_step.sequence + 1, '', ''));
                    await dispatch(selectToolbar(`detail-step-${selected_step.sequence + 1}`));
                },
            },
            {
                description: 'Remove Step',
                disabled: length === 1 ? true : false,
                url: '/icon/minus.png',
                onClick: async () => {
                    await dispatch(deleteStep(selected_step.sequence - 1));
                    await dispatch(selectStep('', ''));
                    await dispatch(selectTask('', '', ''));
                    await dispatch(selectToolbar(''));
                },
            },
            {
                description: 'Add Expected Time',
                disabled: step.has_expected_time || step.expected_time > 0,
                url: '/icon/clock.png',
                onClick: () =>
                    dispatch(changeStepInput('has_expected_time', true, selected_step.sequence)),
            },
            {
                description: 'Add Attachment',
                disabled: step.has_attachments || step.attaches.length > 0,
                url: '/icon/paper-clip.png',
                onClick: () =>
                    dispatch(changeStepInput('has_attachments', true, selected_step.sequence)),
            },
            {
                description: 'Add Task',
                url: '/icon/cluster.png',
                onClick: async () => {
                    await dispatch(addTask(selected_step.sequence, step.tasks.length));
                    await dispatch(
                        selectTask(
                            selected_step.sequence,
                            step.tasks.length + 1,
                            step.tasks.length,
                        ),
                    );
                    onScrollToNewTask();
                },
            },
        ];
        return <Toolbar tools={tools} />;
    };

    return (
        <>
            {step ? (
                <div ref={stepRef}>
                    <div
                        className={`${'StepDetail'} ${
                            selected_step.sequence ? 'ActiveStepDetail' : ''
                        }`}
                        onClick={handleDetailClick}
                    >
                        <div className="CardInput">
                            <label className="H8 Required" htmlFor="title">
                                Title:
                            </label>
                            <textarea
                                required
                                type="text"
                                id="title"
                                name="title"
                                value={step.title}
                                disabled={guide_mode === 'VIEW' && !is_modifying}
                                onChange={handleInputChange}
                            />
                        </div>
                        <div className="CardInput">
                            <label className="H8" htmlFor="description">
                                Description:
                            </label>
                            <textarea
                                type="text"
                                id="description"
                                name="description"
                                value={step.description}
                                disabled={guide_mode === 'VIEW' && !is_modifying}
                                onChange={handleInputChange}
                            />
                        </div>
                        {(step.has_expected_time ||
                            step.expected_time > 0 ||
                            step.expected_time !== null) &&
                            renderExpectedTime()}
                        {(step.has_attachments || step.attaches.length > 0) && renderUpload()}
                        {renderTaskDetail()}
                    </div>
                    {selected_toolbar === `detail-step-${selected_step.sequence}` &&
                        (guide_mode === 'CREATE' || is_modifying) &&
                        renderToolbar()}
                </div>
            ) : null}
        </>
    );
};

export default StepDetail;
