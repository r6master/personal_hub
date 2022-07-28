import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    addAction,
    addGuideToTask,
    addTask,
    addTaskAttach,
    addTaskAttachFromServer,
    changeTaskAttachTitle,
    changeTaskInput,
    deleteAllTaskAttach,
    deleteTask,
    deleteTaskAttach,
    selectTask,
    selectToolbar,
} from '../../actions';
import Toolbar from '../Toolbar';
import FileUploader from '../FileUploader';
import ActionItem from './ActionItem';
import CloseIcon from '../Common/Button/Cross';
import Attach from '../Attach';
import { Tooltip } from '@mui/material';
import { v4 as uuid_v4 } from 'uuid';

function TaskDetail(props) {
    const {
        actions,
        attaches,
        description,
        hasAttachments,
        isMandatory,
        isReport,
        stepIndex,
        stepSequence,
        tasks,
        taskIndex,
        taskSequence,
        taskType,
        title,
    } = props;

    const taskRef = useRef();
    const dispatch = useDispatch();
    const selected_task = useSelector(state => state.selected_task);
    const selected_toolbar = useSelector(state => state.selected_toolbar);
    const is_modifying = useSelector(state => state.is_modifying);
    const guide = useSelector(state => state.guide);
    const guide_mode = useSelector(state => state.guide_mode);
    const guide_type = useSelector(state => state.guide.data.type);

    useEffect(() => {
        onScrollToTask();
    }, []);

    const onScrollToTask = () => {
        if (
            taskRef.current &&
            selected_toolbar === `list-step-${stepSequence}-task-${taskSequence}`
        ) {
            taskRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const onScrollToNewTask = () => {
        const activeTask = document.getElementById('active-task-detail');
        activeTask.scrollIntoView({ behavior: 'smooth' });
    };

    const handleDetailClick = e => {
        e.stopPropagation();
        dispatch(selectTask(stepSequence, taskSequence, taskIndex));
        dispatch(selectToolbar(`detail-step-${stepSequence}-task-${taskSequence}`));
    };

    const handleInputChange = e => {
        dispatch(changeTaskInput(e.target.name, e.target.value, taskSequence, stepSequence));
    };

    const handleMandatoryChange = () => {
        dispatch(changeTaskInput('is_mandatory', false, taskSequence, stepSequence));
    };

    const handleLocalAttach = e => {
        const attaches = e.target.files;

        if (attaches.length !== 0) {
            Array.from(attaches).forEach(attach => {
                console.log({ attaches });
                attach.uid = uuid_v4();
                dispatch(addTaskAttach(attach, taskSequence, stepSequence));
            });
        }
    };

    const handleServerAttach = file => {
        dispatch(addTaskAttachFromServer(file, taskSequence, stepSequence));
    };

    const handleGuideAttach = guide => {
        dispatch(addGuideToTask(guide, taskSequence, stepSequence));
    };

    const handleAttachRemove = ({ uid }) => {
        dispatch(deleteTaskAttach(uid, taskSequence, stepSequence));
    };

    const handleDeleteAttach = () => {
        dispatch(changeTaskInput('has_attachments', false, taskSequence, stepSequence));
        dispatch(deleteAllTaskAttach(taskSequence, stepSequence));
    };

    const renderAttaches = (data, onClick) => {
        return data?.map(({ thumbnail_url, title, type, uid, url }) => (
            <Attach key={uid} thumbnail_url={thumbnail_url} type={type} url={url}>
                {(guide_mode === 'CREATE' || is_modifying) && (
                    <div className="AttachRemoveButton">
                        <CloseIcon
                            size="1rem"
                            color="red"
                            onClick={() => dispatch(onClick(uid, taskSequence, stepSequence))}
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
                            changeTaskAttachTitle({
                                uid,
                                taskSequence,
                                stepSequence,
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
                <div className="taskAttachBox">
                    <FileUploader
                        className="task-attachments"
                        attachType="task-attachments"
                        onLocalAttach={handleLocalAttach}
                        onServerAttach={handleServerAttach}
                        onRemove={handleAttachRemove}
                        onGuideAttach={handleGuideAttach}
                    />
                    {(guide_mode === 'CREATE' || is_modifying) && (
                        // <IconButton className='CancelAttachBtn'  size='small'>

                        // </IconButton>
                        <CloseIcon size="1rem" color="red" onClick={handleDeleteAttach} />
                    )}
                </div>
                <div className="AttachContainer">{renderAttaches(attaches, deleteTaskAttach)}</div>
            </div>
        );
    };

    const renderRadioActionItem = () => {
        return actions.map(({ result, sequence, title }, index) => (
            <div className="RadioContainer" key={index}>
                <input disabled type="radio" value={result || ''} checked={result === 'true'} />
                <ActionItem
                    actionIndex={index}
                    actionSequence={sequence}
                    isReport={isReport}
                    key={index}
                    multiple={true}
                    stepSequence={stepSequence}
                    taskSequence={taskSequence}
                    taskType={taskType}
                    title={title}
                />
            </div>
        ));
    };

    const renderCheckActionItem = () => {
        return actions.map(({ result, sequence, title }, index) => (
            <div className={'CheckContainer'} key={index}>
                <input
                    type="checkbox"
                    disabled
                    checked={result === 'true'}
                    value={result || ''}
                    className={'ActionCheckbox'}
                />
                <ActionItem
                    actionIndex={index}
                    actionSequence={sequence}
                    isReport={isReport}
                    key={index}
                    multiple={true}
                    stepSequence={stepSequence}
                    taskSequence={taskSequence}
                    taskType={taskType}
                    title={title}
                />
            </div>
        ));
    };

    const renderActionItem = () => {
        return actions.map(({ result, sequence, title }, index) => (
            <ActionItem
                actionIndex={index}
                actionSequence={sequence}
                isReport={isReport}
                key={index}
                multiple={false}
                result={result}
                stepSequence={stepSequence}
                taskSequence={taskSequence}
                taskType={taskType}
                title={title}
            />
        ));
    };

    const renderToolbar = () => {
        const tools = [
            {
                description: 'Add Task',
                disabled: false,
                url: '/icon/plus.png',
                onClick: async e => {
                    e.stopPropagation();
                    await dispatch(addTask(stepSequence, taskSequence));
                    await dispatch(selectTask(stepSequence, taskSequence + 1, taskIndex + 1));
                    await dispatch(
                        selectToolbar(`detail-step-${stepSequence}-task-${taskSequence + 1}`),
                    );
                    onScrollToNewTask();
                },
            },
            {
                description: 'Remove Task',
                disabled: false,
                url: '/icon/minus.png',
                onClick: async e => {
                    e.stopPropagation();
                    await dispatch(deleteTask(stepSequence, taskIndex));
                    await dispatch(selectTask(stepSequence, '', ''));
                    await dispatch(selectToolbar(''));
                },
            },
            {
                description: 'Mandatory Task',
                disabled: isMandatory,
                url: '/icon/flag.png',
                onClick: e => {
                    e.stopPropagation();
                    dispatch(changeTaskInput('is_mandatory', true, taskSequence, stepSequence));
                },
            },
            {
                description: 'Add Attachment',
                disabled: hasAttachments || attaches.length > 0,
                url: '/icon/paper-clip.png',
                onClick: e => {
                    e.stopPropagation();
                    dispatch(changeTaskInput('has_attachments', true, taskSequence, stepSequence));
                },
            },
            {
                description: 'Add Radio',
                disabled: taskType !== 'NONE',
                url: '/icon/radio.png',
                onClick: e => {
                    e.stopPropagation();
                    dispatch(addAction(stepSequence, taskSequence, 0));
                    dispatch(changeTaskInput('type', 'RADIO', taskSequence, stepSequence));
                },
            },
            {
                description: 'Add Checkbox',
                disabled: taskType !== 'NONE',
                url: '/icon/checkbox.png',
                onClick: e => {
                    e.stopPropagation();
                    dispatch(addAction(stepSequence, taskSequence, 0));
                    dispatch(changeTaskInput('type', 'CHECK', taskSequence, stepSequence));
                },
            },
            {
                description: 'Add Text',
                disabled: taskType !== 'NONE',
                url: '/icon/text.png',
                onClick: e => {
                    e.stopPropagation();
                    dispatch(addAction(stepSequence, taskSequence, 0));
                    dispatch(changeTaskInput('type', 'TEXT', taskSequence, stepSequence));
                },
            },
            {
                description: 'Add Number',
                disabled: taskType !== 'NONE',
                url: '/icon/number.png',
                onClick: e => {
                    e.stopPropagation();
                    dispatch(addAction(stepSequence, taskSequence, 0));
                    dispatch(changeTaskInput('type', 'NUMBER', taskSequence, stepSequence));
                },
            },
            {
                description: 'Add Photo',
                disabled: taskType !== 'NONE',
                url: '/icon/photo.png',
                onClick: e => {
                    e.stopPropagation();
                    dispatch(addAction(stepSequence, taskSequence, 0));
                    dispatch(changeTaskInput('type', 'PHOTO', taskSequence, stepSequence));
                },
            },
            {
                description: 'Add Video',
                disabled: taskType !== 'NONE',
                url: '/icon/video.png',
                onClick: e => {
                    e.stopPropagation();
                    dispatch(addAction(stepSequence, taskSequence, 0));
                    dispatch(changeTaskInput('type', 'VIDEO', taskSequence, stepSequence));
                },
            },
            {
                description: 'Add Barcode',
                disabled: taskType !== 'NONE',
                url: '/icon/barcode.png',
                onClick: e => {
                    e.stopPropagation();
                    dispatch(addAction(stepSequence, taskSequence, 0));
                    dispatch(changeTaskInput('type', 'BARCODE', taskSequence, stepSequence));
                },
            },
        ];
        return (
            <Toolbar type="TASK" tools={guide_type === 'checklist' ? tools : tools.slice(0, 4)} />
        );
    };

    return (
        <div ref={taskRef}>
            <div
                className={`StepContainerCard ${'FadeIn'} 
                ${
                    stepSequence === selected_task.stepSequence &&
                    taskSequence === selected_task.taskSequence
                        ? 'ActiveTaskDetail'
                        : ''
                }
                `}
                id={
                    stepSequence === selected_task.stepSequence &&
                    taskSequence === selected_task.taskSequence
                        ? 'active-task-detail'
                        : null
                }
                onClick={handleDetailClick}
            >
                <div className="TaskNumber">
                    <span>{`Task ${taskSequence} of ${tasks.length}`}</span>
                </div>
                <div className="CardInput">
                    <label className="H8 Required" htmlFor="title">
                        Title:
                    </label>
                    <textarea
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
                    <label className="H8" htmlFor="description">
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
                {(hasAttachments || attaches.length > 0) && renderUpload()}
                {isMandatory && (
                    <div className="UploadForm">
                        <label className="H8" htmlFor="mandatory">
                            Mandatory:
                        </label>
                        <Tooltip title="This task is mandatory">
                            <img src="/icon/flag.png" alt="flag" width={24} />
                        </Tooltip>
                        {(guide_mode === 'CREATE' || is_modifying) && (
                            <CloseIcon size="1rem" color="red" onClick={handleMandatoryChange} />
                        )}
                    </div>
                )}
                {actions.length > 0 && (
                    <div className={`${taskType === 'PHOTO' && isReport ? '' : 'UploadForm'}`}>
                        <label className="H8" htmlFor="mandatory">
                            Actions:
                        </label>
                        {taskType === 'RADIO' ? (
                            <div className="ActionBox">{renderRadioActionItem()}</div>
                        ) : taskType === 'CHECK' ? (
                            <div className="ActionBox"> {renderCheckActionItem()}</div>
                        ) : (
                            renderActionItem()
                        )}
                    </div>
                )}
            </div>
            {selected_toolbar === `detail-step-${stepSequence}-task-${taskSequence}` &&
                (guide_mode === 'CREATE' || is_modifying) &&
                renderToolbar()}
        </div>
    );
}

export default TaskDetail;
