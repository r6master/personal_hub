import React from 'react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectStep, selectTask, selectToolbar } from '../../actions';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import StepListItem from './StepListItem_WIP';
// import StepListItem from './StepListItem';
import './StepContainer.css';
import StepDetail from './StepDetail';

const StepContainer = props => {
    const { isReport } = props;
    const dispatch = useDispatch();
    const steps = useSelector(state => state.guide.data.steps);

    useEffect(() => {
        if (steps.length > 0) {
            dispatch(selectStep(1, 0));
            dispatch(selectTask(1, '', ''));
            dispatch(selectToolbar('list-step-1'));
        }
    }, []);
    const SortableStepElement = SortableElement(StepListItem);
    const renderStepListItem = () => {
        return steps.map(({ expected_time, sequence, tasks, title }, index) => (
            <SortableStepElement
                expectedTime={expected_time}
                index={index}
                key={sequence}
                length={steps.length}
                stepIndex={index}
                stepSequence={sequence}
                tasks={tasks}
                title={title}
            />
        ));
    };

    return (
        <div className="StepGridContainer">
            <div className="step-col-1 StepContainer">{renderStepListItem()}</div>
            <div className="step-col-2 StepContainer">
                <StepDetail isReport={isReport} length={steps.length} />
            </div>
        </div>
    );
};

export default StepContainer;
