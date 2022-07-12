import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addAction, changeActionInput, deleteAction } from '../../actions';
import AddButton from '../Common/Button/Plus';
import CloseButton from '../Common/Button/Cross';

function ActionItem(props) {
    const {
        actionIndex,
        actionSequence,
        isReport,

        multiple,
        result,
        stepSequence,
        taskSequence,
        taskType,
        title,
    } = props;

    const dispatch = useDispatch();

    const is_modifying = useSelector(state => state.is_modifying);
    const guide_mode = useSelector(state => state.guide_mode);

    const handleInputChange = e => {
        dispatch(changeActionInput(e.target.value, actionSequence, taskSequence, stepSequence));
    };

    const handleInputNumberChange = e => {
        const value = e.target.value;
        dispatch(changeActionInput(value, actionSequence, taskSequence, stepSequence));
    };

    const handleActionAdd = () => {
        dispatch(addAction(stepSequence, taskSequence, actionSequence));
    };

    const handleActionDelete = () => {
        dispatch(deleteAction(stepSequence, taskSequence, actionIndex));
    };

    const renderActionBtn = () => {
        if ((isReport && result) || taskType === 'CHECK' || taskType === 'RADIO') return null;

        return (
            <img alt="icon" className={'ActionIcon'} src={`/icon/${taskType.toLowerCase()}.png`} />
        );
    };

    const renderActionInput = () => {
        if (taskType === 'NUMBER') {
            return (
                <input
                    type="number"
                    disabled={guide_mode !== 'CREATE' && (isReport || !is_modifying)}
                    placeholder="number"
                    min={0}
                    onChange={handleInputNumberChange}
                    value={title || result || 0}
                />
            );
        }
        return (
            <input
                type="text"
                disabled={guide_mode !== 'CREATE' && (isReport || !is_modifying)}
                onChange={handleInputChange}
                placeholder="title"
                value={title || result}
            />
        );
    };

    const renderActionResult = () => {
        if (taskType === 'PHOTO') {
            return <img alt="action-result" className={'ActionsResultImg'} src={`/${result}`} />;
        }
        return <span>{result}</span>;
    };

    return (
        <div className="ActionContainer">
            {renderActionBtn()}
            {result ? renderActionResult() : renderActionInput()}
            {(guide_mode === 'CREATE' || (guide_mode === 'VIEW' && is_modifying)) && (
                <div className={'ActionBtns'}>
                    {multiple && (
                        <div className="BlueActionButton">
                            <AddButton size="1rem" color="#1890ff" onClick={handleActionAdd} />
                        </div>
                    )}

                    {
                        <div className="RedActionButton">
                            <CloseButton size="1rem" color="#ff4d4f" onClick={handleActionDelete} />
                        </div>
                    }
                </div>
            )}
        </div>
    );
}

export default ActionItem;
