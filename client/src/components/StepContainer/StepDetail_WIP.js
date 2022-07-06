import React from 'react';
import { useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    addStep,
    addTask,
    changeStepInput,
    deleteStep,
    selectStep,
    selectTask,
    selectToolbar,
} from '../../actions';
import { getSelectedStepState } from '../../selectors';
import Toolbar from '../Toolbar';

const StepDetail = props => {
    const { expectedTime, index, length, stepIndex, stepSequence, tasks, title } = props;

    const stepRef = useRef();
    const dispatch = useDispatch();
    const step = useSelector(state => getSelectedStepState(state));
    const guide_mode = useSelector(state => state.guide_mode);
    const is_modifying = useSelector(state => state.is_modifying);
    const selected_step = useSelector(state => state.selected_step);
    const selected_toolbar = useSelector(state => state.selected_toolbar);

    const handleDetailClick = () => {
        dispatch(selectStep(selected_step.sequence, selected_step.index));
        dispatch(selectTask(selected_step.sequence, '', ''));
        dispatch(selectToolbar(`detail-step-${selected_step.sequence}`));
    };

    const handleInputChange = e => {
        dispatch(changeStepInput(e.target.name, e.target.value, selected_step.sequence));
    };

    const onScrollToNewTask = () => {
        const activeTask = document.getElementById('active-task-detail');
        activeTask.scrollIntoView({ behavior: 'smooth' });
    };

    const renderExpectedTime = () => {
        return (
            <div className="CardInput">
                <label className="H8" htmlFor="expected_time">
                    Expected Time (min):
                </label>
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
            </div>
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
                        selectTask(selected_step.sequence, step.tasks.length, step.tasks.length),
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
                            <label className="H8" htmlFor="title">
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
