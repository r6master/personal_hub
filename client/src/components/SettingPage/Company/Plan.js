import * as React from 'react';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import SelectBaseFrame from '../../Common/SelectBox/BaseFrame';
import { setPlans, resetPlans } from '../../../actions';
import { useDispatch, useSelector } from 'react-redux';

const Plan = props => {
    const { onClick, planID, disabled } = props;
    const dispatch = useDispatch();
    const plans = useSelector(state => state.plans.plans);
    const [planList, setPlanList] = React.useState([]);

    React.useEffect(() => {
        const fetchPlan = async () => {
            try {
                const response = await axios.get('/api/plans');
                dispatch(setPlans(response.data));
            } catch (error) {
                console.error(error);
                // handle error here
            }
        };

        fetchPlan();

        return () => {
            dispatch(resetPlans());
        };
    }, []);
    React.useEffect(() => {
        if (plans && plans.length > 0) {
            setPlanList(
                plans.map(element => {
                    return {
                        type: element.id,
                        name: element.name,
                    };
                }),
            );
        }
    }, [plans]);

    const handleClick = (optionType, value) => {
        onClick(optionType, value);
    };

    return (
        <>
            {planList.length > 0 && (
                <div className="OptionFrame">
                    <SelectBaseFrame
                        disabled={disabled}
                        title="Content Type"
                        width="10rem"
                        height="2.25rem"
                        item={planList}
                        icon={null}
                        onClick={handleClick}
                        optionType="plan_id"
                        activateOption={planID}
                    />
                </div>
            )}
        </>
    );
};

export default Plan;
