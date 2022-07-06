import React from 'react';
import { IconButton, Tooltip } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { addTask, deleteTask, selectStep, selectTask, selectToolbar } from '../../actions';

const TaskListItem = props => {
    const { isMandatory, stepIndex, stepSequence, taskIndex, taskSequence, title } = props;

    const dispatch = useDispatch();

    const selected_task = useSelector(state => state.selected_task);
    const selected_toolbar = useSelector(state => state.selected_toolbar);
    const guide_mode = useSelector(state => state.guide_mode);
    const is_modifying = useSelector(state => state.is_modifying);

    const handleListClick = e => {
        e.stopPropagation();
        dispatch(selectStep(stepSequence, stepIndex));
        dispatch(selectTask(stepSequence, taskSequence, taskIndex));
        dispatch(selectToolbar(`list-step-${stepSequence}-task-${taskSequence}`));
    };

    const renderToolbar = () => {
        const tools = [
            {
                description: 'Add Task',
                disabled: false,
                url: '/icon/plus.png',
                onClick: () => {
                    dispatch(addTask(stepSequence, taskSequence));
                    dispatch(selectTask(stepSequence, taskSequence + 1, taskIndex + 1));
                    dispatch(selectToolbar(`list-step-${stepSequence}-task-${taskSequence + 1}`));
                },
            },
            {
                description: 'Remove Task',
                disabled: false,
                url: '/icon/minus.png',
                onClick: () => {
                    dispatch(deleteTask(stepSequence, taskIndex));
                    dispatch(selectTask(stepSequence, '', ''));
                    dispatch(selectToolbar(''));
                },
            },
        ];
        return (
            <div className={'ToolbarContainer'}>
                {tools.map(({ description, url, onClick }, index) => (
                    <Tooltip key={index} title={description}>
                        <IconButton className={'ToolbarBtn'} size="small" onClick={onClick}>
                            <img alt="icon" className={'ToolbarIcon'} src={url} />
                        </IconButton>
                    </Tooltip>
                ))}
            </div>
        );
    };

    return (
        <div className="TaskListContainer" onClick={handleListClick}>
            <div
                className={`${'TaskTitleContainer'}
          ${
              stepSequence === selected_task.stepSequence &&
              taskSequence === selected_task.taskSequence
                  ? 'ActiveTaskTitle'
                  : 'TaskTitle'
          }`}
            >
                {stepSequence}-{taskSequence}.{' '}
                {isMandatory && (
                    <Tooltip title="This task is mandatory">
                        <img alt="flag" src="/icon/flag.png" width={12} />
                    </Tooltip>
                )}{' '}
                {title}
            </div>
            {selected_toolbar === `list-step-${stepSequence}-task-${taskSequence}` &&
                (guide_mode === 'CREATE' || is_modifying) &&
                renderToolbar()}
        </div>
    );
};

export default TaskListItem;
