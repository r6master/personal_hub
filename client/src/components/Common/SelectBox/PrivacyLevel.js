import * as React from 'react';
import BaseSelectBox from './BaseFrameV2';
import TreeCheckBox from '../ETC/TreeCheckBox';
import '../Style/Common.css';

const PrivacyLevel = props => {
    const { isEdit, availableLevels, selectedLevel, availbleGroups, selectedGroups, onChange, onCheckTreeItem, isCheckSiblingMode } = props;

    return (
        <div className='PrivacyLevelEditBlock'>
            <BaseSelectBox
                disabled={!isEdit}
                title="Privacy level"
                item={availableLevels}
                onChange={onChange}
                value={selectedLevel}
                isHideAll={true}
            />
            {isEdit ? (
                <div className="PrivacyLevelGroupBlock">
                    <label className='TextGrey'>{selectedLevel?.description}</label>
                    {isEdit && selectedLevel.name === 'group' ? (
                        <div className="GroupBlock">
                            <div className="TreeConatiner">
                                <TreeCheckBox
                                    data={availbleGroups}
                                    onChange={onCheckTreeItem}
                                    isCheckSiblingMode={isCheckSiblingMode ? isCheckSiblingMode : false}
                                    checkedGroup={selectedGroups}
                                />
                            </div>
                        </div>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
};

export default PrivacyLevel;

