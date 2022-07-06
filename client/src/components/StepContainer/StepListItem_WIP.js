import React, { useState } from 'react';
import { DragHandle, ExpandMore } from '@mui/icons-material';
import { IconButton, AccordionDetails, Tooltip, AccordionSummary, Accordion } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import { addStep, addTask, deleteStep, selectStep, selectTask, selectToolbar } from '../../actions';
import TaskListItem from './TaskListItem_WIP';
import { useEffect } from 'react';
// import TaskListItem from './TaskListItem';

const DragHandleIcon = SortableHandle(() => <DragHandle className={'DragIcon'} />);

function StepListItem(props) {
    const { length, stepIndex, stepSequence, tasks, title } = props;

    const dispatch = useDispatch();
    const guide_mode = useSelector(state => state.guide_mode);
    const is_modifying = useSelector(state => state.is_modifying);
    const selected_step = useSelector(state => state.selected_step);
    const selected_toolbar = useSelector(state => state.selected_toolbar);

    const [accordionExpanded, setAccordionExpanded] = useState(false);

    const handleExpandIconClick = () => {
        setAccordionExpanded(prev => !prev);
    };

    const handleListClick = () => {
        dispatch(selectStep(stepSequence, stepIndex));
        dispatch(selectTask(stepSequence, '', ''));
        dispatch(selectToolbar(`list-step-${stepSequence}`));
    };

    // const onScrollToNewTask = () => {
    //     const activeTask = document.getElementById('active-task-detail');
    //     activeTask.scrollIntoView({ behavior: 'smooth' });
    // };

    const renderToolbar = () => {
        const tools = [
            {
                description: 'Add Step',
                disabled: false,
                url: '/icon/plus.png',
                onClick: () => {
                    dispatch(addStep(stepIndex));
                    dispatch(selectStep(stepSequence + 1, stepIndex + 1));
                    dispatch(selectTask(stepSequence + 1, '', ''));
                    dispatch(selectToolbar(`list-step-${stepSequence + 1}`));
                },
            },
            {
                description: 'Remove Step',
                disabled: length === 1 ? true : false,
                url: '/icon/minus.png',
                onClick: () => {
                    dispatch(deleteStep(stepIndex));
                    dispatch(selectStep('', ''));
                    dispatch(selectTask('', '', ''));
                    dispatch(selectToolbar(''));
                },
            },
            {
                description: 'Add Task',
                disabled: false,
                url: '/icon/cluster.png',
                onClick: async () => {
                    await dispatch(addTask(stepSequence, tasks.length));
                    await dispatch(selectTask(stepSequence, tasks.length, tasks.length));
                    // onScrollToNewTask();
                },
            },
        ];
        return (
            <div className="ToolbarContainer">
                {tools.map(({ description, disabled, url, onClick }, index) =>
                    disabled ? (
                        <IconButton
                            key={index}
                            className={'ToolbarBtn'}
                            disabled={true}
                            size="small"
                        >
                            <img alt="icon" className={'ToolbarIcon'} src={url} />
                        </IconButton>
                    ) : (
                        <Tooltip key={index} title={description}>
                            <IconButton
                                className={'ToolbarBtn'}
                                disabled={false}
                                size="small"
                                onClick={onClick}
                            >
                                <img alt="icon" className={'ToolbarIcon'} src={url} />
                            </IconButton>
                        </Tooltip>
                    ),
                )}
            </div>
        );
    };

    return (
        <Accordion expanded={accordionExpanded}>
            <AccordionSummary
                expandIcon={<ExpandMore onClick={handleExpandIconClick} />}
                onClick={handleListClick}
            >
                <div className="StepHeaderContainer" onClick={handleListClick}>
                    <div className="StepTitleContainer">
                        {length > 1 && (guide_mode === 'CREATE' || is_modifying) && (
                            <div className="DragIconContainer">
                                <DragHandleIcon />
                            </div>
                        )}
                        <strong
                            className={
                                selected_step.sequence === stepSequence ? 'ActiveStepTitle' : ''
                            }
                        >
                            {stepSequence}. {title}
                        </strong>
                    </div>
                    {selected_toolbar === `list-step-${stepSequence}` &&
                        (guide_mode === 'CREATE' || is_modifying) &&
                        renderToolbar()}
                </div>
            </AccordionSummary>
            <AccordionDetails className={'TaskListItemContainer'}>
                {tasks.map(({ is_mandatory, sequence, title }, index) => (
                    <TaskListItem
                        isMandatory={is_mandatory}
                        key={sequence}
                        stepIndex={stepIndex}
                        stepSequence={stepSequence}
                        taskIndex={index}
                        taskSequence={sequence}
                        title={title}
                    />
                ))}
            </AccordionDetails>
        </Accordion>
    );
}

export default SortableElement(StepListItem);
